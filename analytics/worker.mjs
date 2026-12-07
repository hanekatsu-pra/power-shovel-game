const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const eventKinds = new Set(['page_open', 'challenge_start']);
const deviceTypes = new Set(['phone', 'tablet', 'pc', 'unknown']);
const maxBodyBytes = 512;
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' });

function isUuid(value) {
  return typeof value === 'string' && uuidPattern.test(value);
}

async function readEvent(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const buffer = new Uint8Array(maxBodyBytes);
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.length > maxBodyBytes) {
      await reader.cancel();
      return null;
    }
    buffer.set(value, size);
    size += value.length;
  }
  try {
    const event = JSON.parse(new TextDecoder().decode(buffer.subarray(0, size)));
    if (!isUuid(event?.id)) return null;
    if (event.kind === 'challenge_finish') {
      if (!Number.isSafeInteger(event.score) || event.score < 0
        || !Number.isSafeInteger(event.criticalCount) || event.criticalCount < 0
        || event.criticalCount > Math.floor(event.score / 50)) return null;

      return { id: event.id.toLowerCase(), kind: event.kind, score: event.score, criticalCount: event.criticalCount };
    }
    if (!eventKinds.has(event.kind) || !deviceTypes.has(event.device)
      || (event.browserId !== null && !isUuid(event.browserId))) return null;

    return {
      id: event.id.toLowerCase(),
      kind: event.kind,
      browserId: event.kind === 'challenge_start' ? event.browserId?.toLowerCase() : null,
      device: event.device,
      source: typeof event.source === 'string' && /^ep[1-4]-(description|qr)$/.test(event.source)
        ? event.source : 'unknown',
    };
  } catch {
    return null;
  }
}

async function dailyBrowserId(browserId, day) {
  if (!browserId) return null;
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + '/' + browserId));
  return Array.from(new Uint8Array(bytes), (value) => value.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/play-events') return new Response(null, { status: 404 });
    const origin = request.headers.get('Origin');
    const allowed = env.PLAY_ORIGINS.split(',').map((value) => value.trim());
    if (!origin || !allowed.includes(origin)) return new Response(null, { status: 403 });

    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store',
      Vary: 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return new Response(null, { status: 405, headers });
    if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
      return new Response(null, { status: 415, headers });
    }

    try {
      const event = await readEvent(request);
      if (!event) return new Response(null, { status: 400, headers });

      const day = dayFormat.format(new Date());
      if (event.kind === 'challenge_finish') {
        await env.PLAY_DB.prepare(
          'INSERT INTO play_challenge_results (challenge_id, day_jst, score, critical_count)'
          + ' VALUES (?, ?, ?, ?) ON CONFLICT(challenge_id) DO NOTHING',
        ).bind(event.id, day, event.score, event.criticalCount).run();
        return new Response(null, { status: 204, headers });
      }

      const country = request.cf?.country;
      const region = country === 'JP' ? 'jp' : /^[A-Z]{2}$/.test(country ?? '')
        && country !== 'XX' && country !== 'ZZ' ? 'overseas' : 'unknown';
      const browserId = await dailyBrowserId(event.browserId, day);
      await env.PLAY_DB.prepare(
        'INSERT INTO play_events (event_id, day_jst, kind, browser_day_id, device, source, region)'
        + ' VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(event_id) DO NOTHING',
      ).bind(event.id, day, event.kind, browserId, event.device, event.source, region).run();
      return new Response(null, { status: 204, headers });
    } catch {
      return new Response(null, { status: 503, headers });
    }
  },
};
