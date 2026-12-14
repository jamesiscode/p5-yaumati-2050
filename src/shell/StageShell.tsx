import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dices,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ClassCode, LessonId, LessonManifest } from './types';

interface StageShellProps {
  schoolName: string;
  lessons: LessonManifest[];
  activeLessonId: LessonId;
  activeSlideIndex: number;
  activePosition: number;
  activeTotal: number;
  hasPrev: boolean;
  hasNext: boolean;
  sfxEnabled: boolean;
  isDrawerOpen: boolean;
  isFullscreen: boolean;
  timerSeconds?: number;
  timerRunning?: boolean;
  activeClass?: ClassCode;
  activeClassPoints?: number;
  onSelectLesson: (id: LessonId) => void;
  onPrevSlide: () => void;
  onNextSlide: () => void;
  onOpenNavigator: () => void;
  onToggleDrawer: () => void;
  onToggleSfx: () => void;
  onToggleFullscreen: () => void;
  onToggleTimer?: () => void;
  onAddClassPoint?: () => void;
  onOpenRandomiser?: () => void;
  onCelebrate: () => void;
  children: React.ReactNode;
}

function formatTimerShort(sec: number): string {
  const s = Math.max(0, sec);
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const rem = String(s % 60).padStart(2, '0');
  return `${m}:${rem}`;
}

export const StageShell: React.FC<StageShellProps> = ({
  schoolName,
  lessons,
  activeLessonId,
  activePosition,
  activeTotal,
  hasPrev,
  hasNext,
  sfxEnabled,
  isDrawerOpen,
  isFullscreen,
  timerSeconds = 300,
  timerRunning = false,
  activeClass = '5A',
  activeClassPoints = 0,
  onSelectLesson,
  onPrevSlide,
  onNextSlide,
  onOpenNavigator,
  onToggleDrawer,
  onToggleSfx,
  onToggleFullscreen,
  onToggleTimer,
  onAddClassPoint,
  onOpenRandomiser,
  onCelebrate,
  children,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [hudActive, setHudActive] = useState(true);
  const idleTimerRef = useRef<number | null>(null);

  // Automatically remove the 60px hosting-badge clearance when opened locally as Offline HTML (file://) or in fullscreen
  const isOnlineHost =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:');
  const bottomSafePx = isOnlineHost && !isFullscreen ? 60 : 0;

  useEffect(() => {
    const updateScale = () => {
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // In fullscreen, fill 100% edge-to-edge on smartboard with zero reserved chrome bars
      const lessonBarReserve = isFullscreen ? 0 : 42;
      const bottomDockReserve = isFullscreen ? 0 : 58 + bottomSafePx;
      const availW = Math.max(320, rect.width);
      const availH = Math.max(200, rect.height - lessonBarReserve - bottomDockReserve);
      const next = Math.min(availW / 1280, availH / 720);
      setScale(Math.max(0.25, next));
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener('resize', updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [isFullscreen, bottomSafePx]);

  // Auto-fade fullscreen control dock smoothly when smartboard is idle
  useEffect(() => {
    if (!isFullscreen) {
      setHudActive(true);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      return;
    }

    const pokeHud = () => {
      setHudActive(true);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => setHudActive(false), 3200);
    };

    pokeHud();
    window.addEventListener('pointermove', pokeHud, { passive: true });
    window.addEventListener('pointerdown', pokeHud, { passive: true });
    window.addEventListener('keydown', pokeHud);
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener('pointermove', pokeHud);
      window.removeEventListener('pointerdown', pokeHud);
      window.removeEventListener('keydown', pokeHud);
    };
  }, [isFullscreen]);

  const activeLesson = lessons.find((l) => l.id === activeLessonId);

  return (
    <div
      ref={viewportRef}
      style={{ paddingBottom: isFullscreen ? '0px' : `${bottomSafePx + 58}px` }}
      className={`relative flex-1 w-full overflow-hidden flex flex-col items-center justify-center select-none ${
        isFullscreen ? 'bg-[#09101E] h-screen w-screen' : 'bg-[#080E1A]'
      }`}
    >
      {/* Lesson Switcher Bar above Stage (hidden in edge-to-edge fullscreen) */}
      {!isFullscreen && (
        <div className="no-print py-1.5 flex items-center gap-1.5 flex-wrap justify-center shrink-0">
          {lessons.map((lesson) => {
            const active = lesson.id === activeLessonId;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onSelectLesson(lesson.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                  active
                    ? 'bg-sky-500 text-slate-950 border-sky-400 shadow-sm'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                }`}
              >
                {lesson.shortLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Fixed 1280x720 Uncapped Smartboard Scaled Stage */}
      <div
        className="relative shrink-0"
        style={{
          width: `${Math.round(1280 * scale)}px`,
          height: `${Math.round(720 * scale)}px`,
        }}
      >
        <div
          id="stage-scaler"
          className={isFullscreen ? 'stage-fullscreen' : ''}
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {/* Quiet Stage Top Metadata */}
          <div className="absolute top-3.5 left-11 right-11 z-20 flex items-center justify-between text-xs font-medium text-slate-400 pointer-events-none">
            <span>
              {schoolName} · Primary 5 NET
              {activeLesson ? ` · ${activeLesson.shortLabel}` : ''}
            </span>
            <span className="font-mono tabular-nums text-sky-300">
              Slide {activePosition} / {activeTotal}
            </span>
          </div>

          {children}
        </div>
      </div>

      {/* Bottom Presentation Control Bar */}
      <div
        style={{ bottom: isFullscreen ? '14px' : `${bottomSafePx + 10}px` }}
        onMouseEnter={() => setHudActive(true)}
        className={`no-print fixed left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F172A]/95 border border-slate-700/80 shadow-xl backdrop-blur-md transition-opacity duration-300 ${
          isFullscreen && !hudActive ? 'opacity-25 hover:opacity-100' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={onPrevSlide}
          disabled={!hasPrev}
          aria-label="Previous slide"
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          onClick={onOpenNavigator}
          title="Slide Grid Navigator (M)"
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap font-mono tabular-nums"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-sky-400" />
          <span>
            {activePosition} / {activeTotal}
          </span>
        </button>

        <button
          type="button"
          onClick={onNextSlide}
          disabled={!hasNext}
          aria-label="Next slide"
          className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-35 text-slate-950 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Compact Fullscreen Live Timer & Class Points HUD */}
        {isFullscreen && onToggleTimer && (
          <>
            <div className="w-px h-5 bg-slate-700 mx-0.5" />
            <button
              type="button"
              onClick={onToggleTimer}
              title="Start / Pause Class Timer"
              className={`px-2.5 py-1.5 rounded-lg font-mono tabular-nums text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                timerRunning
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-300'
              }`}
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTimerShort(timerSeconds)}</span>
            </button>
          </>
        )}

        {isFullscreen && onAddClassPoint && (
          <button
            type="button"
            onClick={onAddClassPoint}
            title={`Award +1 point to ${activeClass}`}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-mono text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            <span>
              {activeClass}: {activeClassPoints}
            </span>
          </button>
        )}

        <div className="w-px h-5 bg-slate-700 mx-0.5" />

        {onOpenRandomiser && isFullscreen && (
          <button
            type="button"
            onClick={onOpenRandomiser}
            title="Student & Group Randomiser (R)"
            className="px-2.5 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Dices className="w-3.5 h-3.5" />
            <span>Pick</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleDrawer}
          title="Teacher & EDB Guide (N)"
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
            isDrawerOpen
              ? 'bg-amber-400 text-slate-950'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Guide (N)</span>
        </button>

        <button
          type="button"
          onClick={onCelebrate}
          title="Celebrate Class Win"
          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Cheer</span>
        </button>

        <button
          type="button"
          onClick={onToggleSfx}
          aria-label={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={sfxEnabled ? 'SFX On' : 'SFX Muted'}
          className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
        >
          {sfxEnabled ? (
            <Volume2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-500" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter smartboard fullscreen'}
          title="Smartboard Fullscreen (F)"
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
            isFullscreen
              ? 'bg-amber-400 text-slate-950'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
          }`}
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Exit Full (F)</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Smartboard Fullscreen</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
