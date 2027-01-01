const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const leaders = 'SELECT submission_id AS id, name, score, critical_count AS criticalCount FROM v2_leaderboard ORDER BY score DESC, critical_count DESC, achieved_at, submission_id LIMIT 100';
// Never accept a score unless both the start and the finish exist in the analytics DB.
// Only explicitly submitted names appear, and neither browser nor challenge IDs are returned.
const save = `INSERT INTO v2_leaderboard(submission_id,challenge_id,name,score,critical_count,achieved_at)
  SELECT ?, r.challenge_id, ?, r.score, r.critical_count, ?
  FROM play_challenge_results r JOIN play_events e ON e.event_id=r.challenge_id
  WHERE e.kind='challenge_start' AND r.challenge_id=? AND r.score=? AND r.critical_count=?
  ON CONFLICT DO NOTHING`;

async function read(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(1024);
  let n = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (n + value.length > bytes.length) { await reader.cancel(); return null; }
    bytes.set(value, n);
    n += value.length;
  }
  const {challengeId, submissionId, name, score, criticalCount} =
    JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes.subarray(0,n)));
  if (typeof challengeId !== 'string' || !uuid.test(challengeId) ||
      typeof submissionId !== 'string' || !uuid.test(submissionId) ||
      challengeId.toLowerCase() === submissionId.toLowerCase() ||
      typeof name !== 'string' || !name.trim() || [...name.trim()].length > 16 ||
      /[\p{Cc}\p{Cf}\p{Cs}]/u.test(name) ||
      !Number.isSafeInteger(score) || score < 0 ||
      !Number.isSafeInteger(criticalCount) || criticalCount < 0 || criticalCount > Math.floor(score / 50)) return null;
  return {challengeId:challengeId.toLowerCase(), submissionId:submissionId.toLowerCase(), name:name.trim(), score, criticalCount};
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/leaderboard') return new Response(null,{status:404});
    const origin = request.headers.get('Origin');
    if (!origin || origin !== env.GAME_ORIGIN) return new Response(null,{status:403});
    const headers = { 'Access-Control-Allow-Origin':origin, 'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers':'Content-Type', 'Cache-Control':'no-store', Vary:'Origin',
      'X-Content-Type-Options':'nosniff' };
    const empty = status => new Response(null,{status,headers});
    if (request.method === 'OPTIONS') return empty(204);
    const db = env.PLAY_DB;
    try {
      if (request.method === 'GET') {
        const {results:entries} = await db.prepare(leaders).all();
        return Response.json({entries},{headers});
      }
      if (request.method !== 'POST') return empty(405);
      if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') return empty(415);
      const data = await read(request).catch(()=>null);
      if (!data) return empty(400);
      const {submissionId,challengeId,name,score,criticalCount} = data;
      const [insert, check, list] = await db.batch([
        db.prepare(save).bind(submissionId,name,new Date().toISOString(),challengeId,score,criticalCount),
        db.prepare('SELECT 1 FROM v2_leaderboard WHERE submission_id=? AND challenge_id=? AND score=? AND critical_count=?').bind(submissionId,challengeId,score,criticalCount),
        db.prepare(leaders),
      ]);
      if (!check.results.length) return empty(409);
      return Response.json({entries:list.results,saved:insert.meta.changes>0},{headers});
    } catch { return empty(503); }
  },
};
