import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export const DevModeHud: React.FC = () => {
  const { devMode, toggleDevMode, inspectOverlay, setInspectOverlay, debugTrail, setDebugTrail } =
    useTheme();
  const [fps, setFps] = useState(60);

  useEffect(() => {
    if (!devMode) return;
    let frames = 0;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      frames++;
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [devMode]);

  if (!devMode) return null;

  return (
    <div
      role="region"
      aria-label="Developer Mode HUD"
      className="fixed bottom-4 left-4 z-[90] border border-[var(--accent)] bg-[var(--bg)]/95 p-3 font-mono text-[11px] text-[var(--text)] shadow-2xl space-y-2"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="text-[var(--accent)] font-bold">DEV_MODE // {fps} FPS</span>
        <button
          type="button"
          onClick={toggleDevMode}
          className="px-1.5 py-0.5 border border-[var(--border)] hover:border-[var(--accent)] text-[10px]"
        >
          EXIT
        </button>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setInspectOverlay(!inspectOverlay)}
          className={`px-2 py-1 border text-[10px] ${
            inspectOverlay ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-[var(--border)]'
          }`}
        >
          INSPECT: {inspectOverlay ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => setDebugTrail(!debugTrail)}
          className={`px-2 py-1 border text-[10px] ${
            debugTrail ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-[var(--border)]'
          }`}
        >
          TRAIL: {debugTrail ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>
  );
};
