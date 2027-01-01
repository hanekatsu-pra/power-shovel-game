import { useEffect, useState, type RefObject } from 'react';
import { Eye, Orbit, Scan } from 'lucide-react';
import { FreeCamera } from './freeCamera';

const labels = {
  leftRear: '左斜め後方',
  centerRear: '後方中央',
  cab: '運転席寄り',
  orbit: '自由視点',
};
export type CameraMode = keyof typeof labels;

export function useFreeCamera(canvas: RefObject<HTMLCanvasElement | null>, active: boolean) {
  const [camera] = useState(() => new FreeCamera());
  useEffect(() => {
    if (active && canvas.current) return camera.bind(canvas.current);
  }, [active, camera, canvas]);
  return camera;
}

type SwitchProps = {
  mode: CameraMode;
  cycle: () => void;
  reset: () => void;
};

export function CameraSwitch({ mode, cycle, reset }: SwitchProps) {
  const free = mode === 'orbit';
  const Icon = free ? Orbit : Eye;
  return (
    <div className="v2-view-switch">
      <style>{viewStyles}</style>
      <button
        id="toggle-camera-view-btn"
        type="button"
        title="視点切り替え（左斜め後方 → 後方中央 → 運転席寄り → 自由視点）"
        onClick={cycle}
        data-mode={mode}
      >
        <Icon size={15} aria-hidden="true" />
        <span>視点</span>
        <strong aria-live="polite">{labels[mode]}</strong>
      </button>
      {free && (
        <div className="v2-view-shortcuts">
          <button id="reset-view-btn" type="button" onClick={reset} title="左斜め後方の視点に切り替える">
            <Scan size={15} aria-hidden="true" />
            左斜め後方に戻る
          </button>
        </div>
      )}
    </div>
  );
}

// The hint disappears without requiring another tap or intercepting gestures.
export function FreeViewHint() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 4200);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <div className="v2-view-hint" role="status">
      <span>ドラッグで回転　ホイールでズーム</span>
      <span>スワイプで回転　2本指でズーム</span>
    </div>
  );
}

export function FreeViewGuide() {
  return (
    <section className="mb-4 rounded-xl border border-slate-700/70 bg-slate-800/60 p-3.5">
      <h3 className="text-sm font-bold text-amber-300">■ 自由視点</h3>
      <p className="mt-2 text-xs leading-relaxed text-slate-200">
        画面上の「視点」を押すと、左斜め後方 → 後方中央 → 運転席寄り → 自由視点の順に切り替わります。
        自由視点では、レバー以外のゲーム画面をドラッグして周囲を見渡せます。マウスホイールか2本指のピンチで拡大・縮小できます。
        画面を上にドラッグすると、吹き抜けを見上げられます。
      </p>
      <p className="mt-1 text-xs leading-relaxed text-slate-300">
        自由視点では、旋回してもカメラの向きは変わりません。「左斜め後方に戻る」を押すと、機体の向きに合わせてカメラが追従します。
      </p>
    </section>
  );
}

const viewStyles = `
  .game-hud-control-panel { pointer-events: none; }
  .game-hud-control-panel > div:first-child { pointer-events: auto; }
  .v2-view-switch { position: relative; }
  .v2-view-switch button, .v2-view-hint {
    display: flex; align-items: center; justify-content: center; gap: 6px;
    white-space: nowrap; font-size: 11px; font-weight: 700;
    border-radius: 8px; border: 1px solid #334155; color: #cbd5e1;
    background: rgb(30 41 59 / 95%); padding: 4px 9px;
  }
  .v2-view-switch button { cursor: pointer; min-width: 119px; min-height: 28px; }
  .v2-view-switch svg, .v2-view-switch strong { color: #fbbf24; }
  .v2-view-switch strong { min-width: 5em; font-weight: 900; }
  .v2-view-switch button[data-mode="orbit"] { background: #422b11; border-color: #e89b25; }
  .v2-view-shortcuts {
    position: absolute; top: calc(100% + 11px); left: 50%; transform: translateX(-50%);
    display: flex; flex-direction: column; gap: 5px; pointer-events: none;
  }
  .v2-view-shortcuts button {
    pointer-events: auto;
    min-width: 0; min-height: 34px; padding: 6px 11px; border-radius: 11px;
    color: white; background: rgb(15 23 42 / 94%); border-color: #a87632;
    box-shadow: 0 3px 9px #0003;
  }
  .v2-view-switch button:hover { background: #334155; }
  .v2-view-switch button:focus-visible { outline: 2px solid white; }
  .v2-view-hint {
    position: absolute; left: 50%; transform: translateX(-50%); bottom: 6%;
    z-index: 25; pointer-events: none; background: rgb(15 23 42 / 90%);
    border-color: #a87632; padding: 7px 14px; border-radius: 20px;
    font-size: clamp(11px, 1.1vw, 14px); color: #fff;
  }
  .v2-view-hint span:last-child { display: none; }
  @media (pointer: coarse) {
    .v2-view-hint span:first-child { display: none; }
    .v2-view-hint span:last-child { display: inline; }
  }
  /* Keep the switch, ignition and both lever pads in reach on small screens. */
  @media (max-width: 949px) {
    .game-hud-title-panel { padding: 4px 7px; }
    .game-hud-title-panel > div:first-child > span { font-size: 12px; }
    .game-hud-title-panel > div + div > span { font-size: 8px; }
    .game-hud-shell { padding: 8px; }
    .game-hud-stats-panel { padding: 5px 7px; gap: 6px; }
  }
  @media (max-width: 815px) {
    .game-hud-title-panel { display: none; }
  }
  @media (max-height: 520px) and (min-width: 540px) {
    .v2-view-shortcuts {
      left: auto; right: -2px; transform: none; flex-direction: row-reverse;
    }
    .v2-view-shortcuts button { min-height: 32px; padding: 4px 8px; }
  }
  @media (max-height: 360px) and (min-width: 540px) {
    .game-hud-shell .game-hud-instruction, .game-hud-shell .game-hud-action-banner {
      top: 89px !important; width: max-content; max-width: 264px;
      font-size: 10px; padding: 4px 8px;
    }
  }
  @media (max-width: 680px) {
    .game-hud-control-panel > div:first-child, .game-hud-action-controls { gap: 2px; }
    .game-hud-action-controls button { padding-inline: 4px; }
    .v2-view-switch button { padding-inline: 5px; min-width: 87px; gap: 4px; }
    #toggle-camera-view-btn > span, .game-hud-stats-panel svg { display: none; }
    .game-hud-stats-panel { gap: 4px; }
    .v2-view-shortcuts button { padding-inline: 5px; min-height: 29px; }
    .v2-view-shortcuts svg { display: none; }
    #ignition-key-panel { max-width: 240px; padding: 4px; gap: 5px; }
    #turn-key-action-btn { padding-inline: 5px; }
  }
`;
