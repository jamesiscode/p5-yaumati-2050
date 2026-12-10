import React from 'react';
import { Clock, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';

interface CountdownTimerProps {
  seconds: number;
  running: boolean;
  onSetPreset: (seconds: number) => void;
  onToggle: () => void;
  onReset: () => void;
  onAdjust: (deltaSeconds: number) => void;
}

const PRESETS = [
  { label: '30s', sec: 30 },
  { label: '3m', sec: 180 },
  { label: '5m', sec: 300 },
  { label: '10m', sec: 600 },
  { label: '12m', sec: 720 },
];

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  seconds,
  running,
  onSetPreset,
  onToggle,
  onReset,
  onAdjust,
}) => {
  const safeSec = Math.max(0, seconds);
  const mins = String(Math.floor(safeSec / 60)).padStart(2, '0');
  const secs = String(safeSec % 60).padStart(2, '0');
  const isLow = running && safeSec > 0 && safeSec <= 30;

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700/80">
        <Clock className={`w-3.5 h-3.5 ${isLow ? 'text-rose-400' : 'text-amber-400'}`} />
        <button
          type="button"
          onClick={() => onAdjust(-30)}
          disabled={safeSec <= 0}
          aria-label="Subtract 30 seconds"
          className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 flex items-center justify-center cursor-pointer"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span
          className={`font-mono tabular-nums font-bold text-sm w-12 text-center ${
            isLow ? 'text-rose-400' : 'text-amber-300'
          }`}
        >
          {mins}:{secs}
        </span>
        <button
          type="button"
          onClick={() => onAdjust(30)}
          aria-label="Add 30 seconds"
          className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      <div className="hidden xl:flex items-center gap-1">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onSetPreset(p.sec)}
            className="px-2 py-1 rounded-md bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onToggle}
        className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
          running
            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
            : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
        }`}
      >
        {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        <span>{running ? 'Pause' : 'Start'}</span>
      </button>

      <button
        type="button"
        onClick={onReset}
        aria-label="Reset timer"
        title="Reset timer"
        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 flex items-center justify-center cursor-pointer shrink-0"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
