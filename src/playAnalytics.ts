type PlayEvent = 'page_open' | 'challenge_start';
type DeviceCategory = 'phone' | 'tablet' | 'pc' | 'unknown';

const endpoint = import.meta.env.VITE_PLAY_ANALYTICS_URL
  || (import.meta.env.DEV ? 'http://127.0.0.1:8788/play-events' : '');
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

export function recordPlayEvent(kind: PlayEvent) {
  if (!endpoint || !globalThis.crypto?.randomUUID) return null;

  const id = crypto.randomUUID();
  sendEvent({
    id,
    kind,
    browserId: kind === 'challenge_start' ? getBrowserId() : null,
    device: getDevice(),
    source: getSource(),
  });
  return id;
}

export function recordChallengeFinish(id: string, score: number, criticalCount: number) {
  sendEvent({ id, kind: 'challenge_finish', score, criticalCount });
}

function sendEvent(payload: object) {
  // Collection failures do not interrupt the game.
  void fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
    credentials: 'omit',
  }).catch(() => {});
}
