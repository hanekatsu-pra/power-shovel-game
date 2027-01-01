import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { GameStats } from '../types';
import {
  getLeaderboard, getSavedNickname, savePersonalBest, submitScore,
  type LeaderboardEntry,
} from '../challengeRecords';

interface GameOverModalProps {
  stats: GameStats;
  onRestart: () => void;
}

const rankingPositions = Array.from({ length: 100 }, (_, index) => index + 1);
const button = 'rounded-lg px-3 py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:opacity-50';
const secondaryButton = `${button} border border-amber-500/60 bg-slate-800 hover:bg-slate-700`;

function ChallengeResults({ stats, onRestart }: GameOverModalProps) {
  const [best, setBest] = useState<ReturnType<typeof savePersonalBest> | null>(null);
  const [screen, setScreen] = useState<'result' | 'submit' | 'ranking'>('result');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [registered, setRegistered] = useState(false);
  const submissionId = useRef<string | null>(null);
  const rankingList = useRef<HTMLDivElement>(null);
  const currentRankRow = useRef<HTMLTableRowElement>(null);
  const [name, setName] = useState(getSavedNickname);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setBest(savePersonalBest(stats.ballsLoaded, stats.criticalCount));
  }, [stats.ballsLoaded, stats.criticalCount]);

  const currentRankIndex = registered ? entries.findIndex((entry) => entry.id === submissionId.current) : -1;

  useLayoutEffect(() => {
    const list = rankingList.current;
    const row = currentRankRow.current;
    if (screen !== 'ranking' || busy || error || currentRankIndex < 0 || !list || !row) return;

    const bottom = list.scrollHeight - list.clientHeight;
    const rowBounds = row.getBoundingClientRect();
    const listBounds = list.getBoundingClientRect();
    const centeredRow = list.scrollTop + rowBounds.top - listBounds.top
      - (list.clientHeight - rowBounds.height) / 2;
    const target = Math.max(0, Math.min(bottom, centeredRow));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || bottom - target < 1) {
      list.scrollTop = target;
      return;
    }

    list.scrollTop = bottom;
    const startTime = performance.now() + 250;
    const duration = Math.min(2200, 800 + (bottom - target) * 0.65);
    let frame = requestAnimationFrame(animate);

    const scrollArea = list;
    function animate(now: number) {
      const progress = Math.max(0, Math.min(1, (now - startTime) / duration));
      const eased = 1 - (1 - progress) ** 3;
      scrollArea.scrollTop = bottom + (target - bottom) * eased;
      if (progress < 1) frame = requestAnimationFrame(animate);
    }

    const cancel = () => cancelAnimationFrame(frame);
    const listeners = new AbortController();
    for (const event of ['pointerdown', 'wheel', 'keydown']) {
      list.addEventListener(event, cancel, { passive: true, signal: listeners.signal });
    }
    return () => {
      cancel();
      listeners.abort();
    };
  }, [screen, busy, error, currentRankIndex]);

  async function showRanking() {
    setScreen('ranking');
    setError('');
    setNotice('');
    setBusy(true);
    try {
      setEntries(await getLeaderboard());
    } catch {
      setError('ランキングを読み込めませんでした。');
    } finally {
      setBusy(false);
    }
  }

  async function publishScore(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nickname = name.trim();
    if (!nickname || [...nickname].length > 16) {
      setError('ニックネームを1〜16文字で入力してください。');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const id = submissionId.current ??= crypto.randomUUID();
      const result = await submitScore(id, nickname, stats.ballsLoaded, stats.criticalCount);
      const rankIndex = result.entries.findIndex((entry) => entry.id === id);
      setEntries(result.entries);
      setRegistered(true);
      if (rankIndex < 0) {
        setNotice('今回の記録は登録済みです。上位100位の表示範囲外です。');
      } else {
        setNotice(`今回の記録は ${rankIndex + 1}位です。`);
      }
      setScreen('ranking');
    } catch {
      setError('記録を登録できませんでした。ブラウザの保存設定や接続を確認してください。');
    } finally {
      setBusy(false);
    }
  }

  const title = { result: 'チャレンジ終了', submit: 'ランキングに載せる', ranking: '通算ランキング' }[screen];

  function backToResults() {
    setError('');
    setNotice('');
    setScreen('result');
  }

  return (
    <div id="game-over-modal" className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-2 text-slate-100 backdrop-blur-md sm:p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="challenge-results-title"
        className={`max-h-[calc(100dvh-1rem)] w-full rounded-2xl sm:max-h-[calc(100dvh-2rem)] border-2 border-amber-500/60 bg-slate-900 p-3 text-center shadow-2xl sm:p-4 ${screen === 'ranking' ? 'flex max-w-xl flex-col overflow-hidden' : 'max-w-lg overflow-y-auto'}`}>
        <h2 id="challenge-results-title" className="mb-2 shrink-0 text-xl font-black">{title}</h2>
        {screen === 'result' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-amber-500/40 bg-slate-950 p-2">
                <div className="text-sm font-bold">今回の記録</div>
                <div className="text-4xl font-black text-emerald-400">{stats.ballsLoaded}<span className="text-xl">個</span></div>
                <p className="mt-1 text-sm">クリティカル <strong className="text-amber-400">{stats.criticalCount}回</strong></p>
              </div>
              <div className="rounded-xl border border-amber-500/40 bg-slate-950 p-2">
                <div className="text-sm font-bold">自己ベスト</div>
                <div className="text-4xl font-black text-amber-400">{best?.stored ? <>{best.score}<span className="text-xl">個</span></> : '—'}</div>
                <p className="mt-1 text-sm">
                  クリティカル <strong className="text-amber-400">
                    {best?.stored ? (best.criticalCount === null ? '—' : `${best.criticalCount}回`) : '—'}
                  </strong>
                </p>
              </div>
            </div>
            {best?.stored === false && <p className="mt-1 text-sm text-amber-200">このブラウザでは自己ベストを保存できません。</p>}
            <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm">
              <button type="button" disabled={registered} className={`${button} bg-amber-400 text-slate-950 hover:bg-amber-300`} onClick={() => setScreen('submit')}>
                {registered ? '今回の記録は登録済み' : 'ランキングに載せる'}
              </button>
              <button type="button" className={secondaryButton} onClick={showRanking}>ランキングを見る</button>
              <button type="button" id="restart-challenge-btn" className={`${secondaryButton} inline-flex items-center gap-1`} onClick={onRestart}>
                <RotateCcw aria-hidden="true" size={15} />もう一度挑戦
              </button>
            </div>
          </>
        )}
        {screen === 'submit' && (
          <form className="mt-3 space-y-3" onSubmit={publishScore}>
            <p>今回の記録は <strong className="text-amber-400">収納 {stats.ballsLoaded}個・クリティカル {stats.criticalCount}回</strong> です。</p>
            <label className="mx-auto block max-w-xs text-left">
              <span className="text-sm font-bold">公開用ニックネーム（1〜16文字）</span>
              <input autoComplete="off" required disabled={busy} value={name} onChange={(event) => setName(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-500 bg-slate-950 p-2 text-base focus:border-amber-400 focus:outline-none" />
            </label>
            <div className="flex flex-wrap justify-center gap-2 text-sm">
              <button type="submit" disabled={busy} className={`${button} bg-amber-400 text-slate-950 hover:bg-amber-300`}>{busy ? '登録中…' : 'この記録を登録'}</button>
              <button type="button" disabled={busy} className={secondaryButton} onClick={backToResults}>結果に戻る</button>
            </div>
          </form>
        )}
        {screen === 'ranking' && (
          <>
            {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}
            {busy && <p role="status" className="p-3 text-sm">読み込み中…</p>}
            {!busy && !error && (
              <div className="my-2 flex min-h-0 flex-col">
                <p className="mb-1 text-xs text-slate-300">上位100プレイ。収納個数が同じ場合はクリティカル回数順。</p>
                <p className="mb-1 text-xs text-slate-300 pointer-coarse:block hidden">上下にスワイプして順位を見る</p>
                {entries.length === 0 && <p className="mb-1 text-sm">まだ登録された記録がありません。</p>}
                <div ref={rankingList} className="min-h-0 touch-pan-y overflow-y-auto overscroll-y-contain rounded-lg border border-amber-500/30"
                  role="region" aria-label="1位から100位までのランキング一覧" tabIndex={0}>
                  <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
                    <thead className="sticky top-0 bg-slate-800 text-xs text-slate-300">
                      <tr>
                        <th scope="col" className="w-12 px-1 py-1">順位</th>
                        <th scope="col" className="px-1 py-1 text-left">ニックネーム</th>
                        <th scope="col" className="w-16 px-1 py-1 text-right">収納個数</th>
                        <th scope="col" className="w-20 px-1 py-1 text-right">クリティカル</th>
                        <th scope="col" className="w-24 px-1 py-1">称号</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rankingPositions.map((rank) => {
                        const entry = entries[rank - 1];
                        const isCurrentRecord = rank === currentRankIndex + 1;
                        const rowStyle = entry ? 'bg-slate-950' : 'bg-slate-900/60 text-slate-400';
                        return (
                          <tr key={rank} ref={isCurrentRecord ? currentRankRow : undefined}
                            aria-current={isCurrentRecord ? 'true' : undefined}
                            className={isCurrentRecord ? 'bg-amber-950/80 text-amber-100' : rowStyle}>
                            <th scope="row" className="border-t border-amber-500/20 px-1 py-1 font-black text-amber-400">{rank}位</th>
                            <td className="break-all border-t border-amber-500/20 px-1 py-1 text-left">{entry?.name ?? '—'}</td>
                            <td className="border-t border-amber-500/20 px-1 py-1 text-right font-bold">{entry ? `${entry.score}個` : '—'}</td>
                            <td className="border-t border-amber-500/20 px-1 py-1 text-right">
                              {entry ? (entry.criticalCount === null ? '未記録' : `${entry.criticalCount}回`) : '—'}
                            </td>
                            <td className="border-t border-amber-500/20 px-1 py-1">
                              {entry && entry.criticalCount !== null && entry.criticalCount > 0 && entry.score === entry.criticalCount * 50
                                ? <span className="inline-block rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-bold text-amber-300">パーフェクト</span>
                                : <span className="text-slate-400">—</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            <div className="mt-2 flex shrink-0 flex-wrap justify-center gap-2 text-sm">
              {error && <button type="button" className={secondaryButton} onClick={showRanking}>再読み込み</button>}
              <button type="button" disabled={busy} className={secondaryButton} onClick={backToResults}>結果に戻る</button>
            </div>
          </>
        )}
        {error && <p role="alert" className="mt-2 text-sm text-rose-300">{error}</p>}
      </section>
    </div>
  );
}

export function GameOverModal(props: GameOverModalProps) {
  return props.stats.isGameOver ? <ChallengeResults {...props} /> : null;
}
