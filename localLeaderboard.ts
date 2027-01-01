import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const maxBodyBytes = 1024;
const leaderboardLimit = 100;
const playerIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const localAddresses = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];

function sendJson(response: ServerResponse, status: number, value: unknown) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(value));
}

async function readSubmission(request: IncomingMessage) {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const bytes = Buffer.from(chunk);
    size += bytes.length;
    if (size > maxBodyBytes) return null;
    chunks.push(bytes);
  }

  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const name = typeof data?.name === 'string' ? data.name.trim() : '';
    if (
      !name || [...name].length > 16 || /[\p{Cc}\p{Cf}]/u.test(name)
      || typeof data.playerId !== 'string'
      || !playerIdPattern.test(data.playerId)
      || typeof data.submissionId !== 'string' || !playerIdPattern.test(data.submissionId)
      || !Number.isSafeInteger(data.score) || data.score < 0
      || !Number.isSafeInteger(data.criticalCount) || data.criticalCount < 0
      || data.criticalCount > Math.floor(data.score / 50)
    ) return null;

    return {
      name,
      playerId: data.playerId as string,
      submissionId: data.submissionId as string,
      score: data.score as number,
      criticalCount: data.criticalCount as number,
    };
  } catch {
    return null;
  }
}

export function localLeaderboard(): Plugin {
  return {
    name: 'local-leaderboard',
    configureServer(server) {
      const leaderboardPath = `${server.config.base}api/leaderboard`;
      const directory = resolve(server.config.root, '.local');
      mkdirSync(directory, { recursive: true });
      const database = new DatabaseSync(resolve(directory, 'leaderboard.sqlite'));
      database.exec('PRAGMA busy_timeout = 3000; BEGIN IMMEDIATE;');
      try {
        const columns = database.prepare('PRAGMA table_info(leaderboard)').all();
        const migrate = columns.length > 0 && !columns.some((column) => column.name === 'submission_id');
        if (migrate) {
          database.exec('ALTER TABLE leaderboard RENAME TO leaderboard_previous;');
        }
        database.exec(`
          CREATE TABLE IF NOT EXISTS leaderboard (
            submission_id TEXT NOT NULL PRIMARY KEY,
            player_id TEXT NOT NULL,
            name TEXT NOT NULL,
            score INTEGER NOT NULL CHECK (score >= 0),
            achieved_at TEXT NOT NULL,
            critical_count INTEGER CHECK (critical_count >= 0 AND critical_count <= score / 50)
          );
        `);
        if (migrate) {
          const criticalCount = columns.some((column) => column.name === 'critical_count') ? 'critical_count' : 'NULL';
          database.exec(`
            INSERT INTO leaderboard (submission_id, player_id, name, score, achieved_at, critical_count)
            SELECT player_id, player_id, name, score, achieved_at, ${criticalCount}
            FROM leaderboard_previous;
            DROP TABLE leaderboard_previous;
          `);
        }
        database.exec(`
          CREATE INDEX IF NOT EXISTS leaderboard_play_order
            ON leaderboard (score DESC, critical_count DESC, achieved_at ASC, submission_id ASC);
          COMMIT;
        `);
      } catch (error) {
        database.exec('ROLLBACK');
        database.close();
        throw error;
      }

      const getLeaders = database.prepare(`
        SELECT submission_id AS id, name, score, critical_count AS criticalCount FROM leaderboard
        ORDER BY score DESC, critical_count DESC, achieved_at ASC, submission_id ASC LIMIT ?
      `);
      const save = database.prepare(`
        INSERT INTO leaderboard (submission_id, player_id, name, score, achieved_at, critical_count)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT (submission_id) DO NOTHING
      `);

      server.httpServer?.once('close', () => database.close());
      server.middlewares.use(async (request, response, next) => {
        if (request.url?.split('?')[0] !== leaderboardPath) return next();
        if (
          !localAddresses.includes(request.socket.remoteAddress ?? '')
          || (request.headers.origin && request.headers.origin !== `http://${request.headers.host}`)
          || request.headers['sec-fetch-site'] === 'cross-site'
        ) {
          return sendJson(response, 403, { error: 'Local requests only' });
        }

        try {
          if (request.method === 'POST') {
            if (!request.headers['content-type']?.startsWith('application/json')) {
              return sendJson(response, 415, { error: 'Expected JSON' });
            }
            const submission = await readSubmission(request);
            if (!submission) return sendJson(response, 400, { error: 'Invalid score or nickname' });
            const { submissionId, playerId, name, score, criticalCount } = submission;
            const result = save.run(submissionId, playerId, name, score, new Date().toISOString(), criticalCount);
            return sendJson(response, 200, { entries: getLeaders.all(leaderboardLimit), saved: result.changes > 0 });
          }
          if (request.method === 'GET') return sendJson(response, 200, { entries: getLeaders.all(leaderboardLimit) });
          response.setHeader('Allow', 'GET, POST');
          return sendJson(response, 405, { error: 'Method not allowed' });
        } catch (error) {
          server.config.logger.error(`Local leaderboard: ${String(error)}`);
          return sendJson(response, 500, { error: 'Leaderboard unavailable' });
        }
      });
    },
  };
}
