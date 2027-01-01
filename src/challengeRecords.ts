const personalBestKey = 'power-shovel.personal-best';
const playerIdKey = 'power-shovel.leaderboard-player';
const nicknameKey = 'power-shovel.leaderboard-name';
const leaderboardUrl = `${import.meta.env.BASE_URL}api/leaderboard`;

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  criticalCount: number | null;
}

interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  saved?: boolean;
}

interface ChallengeRecord {
  score: number;
  criticalCount: number | null;
}

function readPersonalBest(raw: string | null): ChallengeRecord | null {
  if (raw === null) return null;

  try {
    const record = JSON.parse(raw);
    const score = typeof record === 'number' ? record : record?.score;
    if (!Number.isSafeInteger(score) || score < 0) return null;

    const criticalCount = record?.criticalCount;
    return {
      score,
      criticalCount: Number.isSafeInteger(criticalCount) && criticalCount >= 0 && criticalCount <= Math.floor(score / 50)
        ? criticalCount
        : null,
    };
  } catch {
    return null;
  }
}

export function savePersonalBest(score: number, criticalCount: number) {
  const current = { score, criticalCount };
  try {
    const previous = readPersonalBest(localStorage.getItem(personalBestKey));
    const improvesBest = !previous || score > previous.score
      || (score === previous.score && (previous.criticalCount === null || criticalCount > previous.criticalCount));
    const best = improvesBest ? current : previous;
    localStorage.setItem(personalBestKey, JSON.stringify(best));
    return { ...best, stored: true };
  } catch {
    return { ...current, stored: false };
  }
}

export function getSavedNickname() {
  try {
    return localStorage.getItem(nicknameKey) ?? '';
  } catch {
    return '';
  }
}

async function requestLeaderboard(options?: RequestInit): Promise<LeaderboardResponse> {
  const response = await fetch(leaderboardUrl, options);
  if (!response.ok) throw new Error('Leaderboard unavailable');
  return response.json();
}

export async function getLeaderboard() {
  return (await requestLeaderboard()).entries;
}

export async function submitScore(submissionId: string, name: string, score: number, criticalCount: number) {
  let playerId = localStorage.getItem(playerIdKey);
  if (!playerId) {
    playerId = crypto.randomUUID();
    localStorage.setItem(playerIdKey, playerId);
  }
  const result = await requestLeaderboard({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ submissionId, playerId, name, score, criticalCount }),
  });
  try {
    localStorage.setItem(nicknameKey, name);
  } catch {
    // The server has already received the score.
  }
  return result;
}
