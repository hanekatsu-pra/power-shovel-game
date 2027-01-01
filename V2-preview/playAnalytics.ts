type PlayEvent = 'page_open' | 'challenge_start';
type DeviceCategory = 'phone' | 'tablet' | 'pc' | 'unknown';

// Only the live Pages site records events. Local V2 games use SQLite alone.
const live = import.meta.env.PROD && location.origin === 'https://hanekatsu-pra.github.io';
const endpoint = live ? import.meta.env.VITE_PLAY_ANALYTICS_URL : '';
const ranking = 'https://power-shovel-v2-ranking.hanekatsu-pra.workers.dev/leaderboard';
const browserKey = 'power-shovel.analytics-browser';
const sourceKey = 'power-shovel.analytics-source';
let pageSource: string | undefined;

function getSource() {
  if (pageSource) return pageSource;

  const source = new URLSearchParams(location.search).get('from') ?? '';
  const taggedSource = /^ep[1-4]-(description|qr)$/.test(source) ? source : undefined;
  try {
    if (taggedSource) sessionStorage.setItem(sourceKey, taggedSource);
    const savedSource = sessionStorage.getItem(sourceKey) ?? '';
    pageSource = /^ep[1-4]-(description|qr)$/.test(savedSource) ? savedSource : 'unknown';
  } catch {
    pageSource = taggedSource ?? 'unknown';
  }
  return pageSource;
}

function getBrowserId(): string | null {
  try {
    const saved = localStorage.getItem(browserKey);
    if (saved) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(browserKey, id);
    return id;
  } catch {
    return null;
  }
}

function getDevice(): DeviceCategory {
  const agent = navigator.userAgent;
  if (/iPad|Tablet|Kindle|Silk/i.test(agent)
    || (/Android/i.test(agent) && !/Mobile/i.test(agent))
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'tablet';
  if (/Mobile|iPhone|iPod|Android/i.test(agent)) return 'phone';
  if (/Windows|Macintosh|Linux|CrOS/i.test(agent)) return 'pc';
  return 'unknown';
}

type Run = { id: string; start: Promise<boolean>; finish?: Promise<boolean> };
let run: Run | undefined;

export function recordPlayEvent(kind: PlayEvent) {
  if (!endpoint || !globalThis.crypto?.randomUUID) return null;

  const id = crypto.randomUUID();
  const start = sendEvent({
    id,
    kind,
    browserId: kind === 'challenge_start' ? getBrowserId() : null,
    device: getDevice(),
    source: getSource(),
  });
  if (kind === 'challenge_start') run = { id, start };
  return id;
}

export function finishRun(score: number, criticalCount: number) {
  if (!run || run.finish) return;
  run.finish = sendEvent({ id: run.id, kind: 'challenge_finish', score, criticalCount });
}

async function sendEvent(payload: object): Promise<boolean> {
  // Reusing the event ID makes a retry safe, even after a lost response.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), keepalive: true, credentials: 'omit',
        signal: AbortSignal.timeout(7000),
      });
      if (response.ok) return true;
      if (response.status < 500) return false;
    } catch { /* Offline play remains available. */ }
  }
  return false;
}

export async function rankingRequest(options?: RequestInit) {
  if (!live) return fetch(import.meta.env.BASE_URL + 'api/leaderboard', options);
  const base = { credentials: 'omit' as const, cache: 'no-store' as const };
  if (!options) return fetch(ranking, { ...base, signal: AbortSignal.timeout(10000) });
  const current = run;
  if (!current?.finish || !await current.start || !await current.finish) throw Error('Incomplete challenge');
  const { submissionId, name, score, criticalCount } = JSON.parse(String(options.body));
  return fetch(ranking, {
    ...base, signal: AbortSignal.timeout(10000),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ challengeId: current.id, submissionId, name, score, criticalCount }),
  });
}
