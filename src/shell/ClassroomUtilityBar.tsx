import React from 'react';
import { Dices, Minus, Plus } from 'lucide-react';
import { CountdownTimer } from './CountdownTimer';
import { CLASS_CODES, ClassCode, ClassPointsMap, GroupingMode } from './types';

interface ClassroomUtilityBarProps {
  classPoints: ClassPointsMap;
  activeClass: ClassCode;
  groupingMode: GroupingMode;
  timerSeconds: number;
  timerRunning: boolean;
  onSelectClass: (cls: ClassCode) => void;
  onChangePoints: (cls: ClassCode, delta: number) => void;
  onChangeMode: (mode: GroupingMode) => void;
  onSetTimerPreset: (sec: number) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onAdjustTimer: (delta: number) => void;
  onOpenRandomiser: () => void;
}

const MODE_OPTIONS: { id: GroupingMode; label: string; activeClass: string }[] = [
  { id: 'all', label: 'All Modes', activeClass: 'bg-sky-500 text-slate-950' },
  { id: 'solo', label: 'Solo', activeClass: 'bg-emerald-400 text-slate-950' },
  { id: 'pair', label: 'Pair A & B', activeClass: 'bg-amber-400 text-slate-950' },
  { id: 'group', label: 'Group A–E', activeClass: 'bg-indigo-400 text-slate-950' },
];

export const ClassroomUtilityBar: React.FC<ClassroomUtilityBarProps> = ({
  classPoints,
  activeClass,
  groupingMode,
  timerSeconds,
  timerRunning,
  onSelectClass,
  onChangePoints,
  onChangeMode,
  onSetTimerPreset,
  onToggleTimer,
  onResetTimer,
  onAdjustTimer,
  onOpenRandomiser,
}) => {
  return (
    <div className="no-print w-full bg-[#0F172A] border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-3">
      {/* Class Points Strip */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-slate-400 whitespace-nowrap shrink-0">
          Class Points
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {CLASS_CODES.map((cls) => {
            const isSelected = cls === activeClass;
            return (
              <div
                key={cls}
                className={`flex items-center gap-1 rounded-lg px-1.5 py-0.5 border transition-colors ${
                  isSelected
                    ? 'bg-slate-800 border-sky-400/80 text-white'
                    : 'bg-slate-900/80 border-slate-800 text-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectClass(cls)}
                  className="text-xs font-bold px-1 hover:text-sky-300 cursor-pointer whitespace-nowrap"
                  title={`Set active class to ${cls}`}
                >
                  {cls}
                </button>
                <span className="font-mono tabular-nums text-xs font-bold text-amber-300 min-w-[20px] text-center">
                  {classPoints[cls]}
                </span>
                <button
                  type="button"
                  onClick={() => onChangePoints(cls, 1)}
                  aria-label={`Add point to ${cls}`}
                  className="w-5 h-5 rounded bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-slate-950 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangePoints(cls, -1)}
                  aria-label={`Remove point from ${cls}`}
                  className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Minus className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grouping Mode Segmented Control */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-slate-400 whitespace-nowrap shrink-0">
          Mode
        </span>
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-950 border border-slate-800">
          {MODE_OPTIONS.map((opt) => {
            const active = groupingMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeMode(opt.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? opt.activeClass
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Countdown Timer + Dual Randomiser */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <CountdownTimer
          seconds={timerSeconds}
          running={timerRunning}
          onSetPreset={onSetTimerPreset}
          onToggle={onToggleTimer}
          onReset={onResetTimer}
          onAdjust={onAdjustTimer}
        />
        <button
          type="button"
          onClick={onOpenRandomiser}
          title="Open Student & Group Randomiser (R)"
          className="px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/50 text-indigo-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
        >
          <Dices className="w-3.5 h-3.5 text-indigo-300" />
          <span>Randomiser (R)</span>
        </button>
      </div>
    </div>
  );
};
