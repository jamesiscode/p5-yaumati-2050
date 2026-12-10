import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LessonId, LessonManifest } from './types';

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
  onSelectLesson: (id: LessonId) => void;
  onPrevSlide: () => void;
  onNextSlide: () => void;
  onOpenNavigator: () => void;
  onToggleDrawer: () => void;
  onToggleSfx: () => void;
  onCelebrate: () => void;
  children: React.ReactNode;
}

interface FullscreenDoc extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenEl extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

function detectBrowserFullscreen(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const fsDoc = document as FullscreenDoc;
  if (fsDoc.fullscreenElement || fsDoc.webkitFullscreenElement) return true;
  // Detect browser F11 fullscreen
  const heightMatch = Math.abs(window.innerHeight - window.screen.height) <= 4;
  const widthMatch = Math.abs(window.innerWidth - window.screen.width) <= 4;
  return heightMatch && widthMatch;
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
  onSelectLesson,
  onPrevSlide,
  onNextSlide,
  onOpenNavigator,
  onToggleDrawer,
  onToggleSfx,
  onCelebrate,
  children,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => detectBrowserFullscreen());

  // Automatically remove the 60px hosting-badge clearance when opened locally as Offline HTML (file://)
  const isOnlineHost =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:');
  const bottomSafePx = isOnlineHost ? 60 : 0;

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(detectBrowserFullscreen());
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    window.addEventListener('resize', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
      window.removeEventListener('resize', syncFullscreen);
    };
  }, []);

  useEffect(() => {
    const updateScale = () => {
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Reserve space for the compact lesson strip (when not fullscreen) and control dock + online safe strip
      const lessonBarReserve = isFullscreen ? 0 : 42;
      const bottomDockReserve = 58 + bottomSafePx;
      const availW = Math.max(320, rect.width);
      const availH = Math.max(200, rect.height - lessonBarReserve - bottomDockReserve);
      // Uncapped scaling so 1080p & 4K smartboards fill cleanly edge-to-edge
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

  const toggleFullscreen = () => {
    const fsDoc = document as FullscreenDoc;
    const rootEl = document.documentElement as FullscreenEl;
    if (!fsDoc.fullscreenElement && !fsDoc.webkitFullscreenElement) {
      if (rootEl.requestFullscreen) {
        rootEl.requestFullscreen().catch(() => {});
      } else if (rootEl.webkitRequestFullscreen) {
        rootEl.webkitRequestFullscreen();
      }
    } else if (fsDoc.exitFullscreen) {
      fsDoc.exitFullscreen().catch(() => {});
    } else if (fsDoc.webkitExitFullscreen) {
      fsDoc.webkitExitFullscreen();
    }
  };

  return (
    <div
      ref={viewportRef}
      style={{ paddingBottom: `${bottomSafePx + 58}px` }}
      className="relative flex-1 w-full overflow-hidden flex flex-col items-center justify-center bg-[#080E1A] select-none"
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
          <div className="absolute top-4 left-12 right-12 z-20 flex items-center justify-between text-xs font-medium text-slate-400 pointer-events-none">
            <span>{schoolName} · Primary 5 NET</span>
            <span className="font-mono tabular-nums text-sky-300">
              Slide {activePosition} / {activeTotal}
            </span>
          </div>

          {children}
        </div>
      </div>

      {/* Bottom Presentation Control Bar (Lifted above online 60px hosting-badge clearance) */}
      <div
        style={{ bottom: `${bottomSafePx + 10}px` }}
        className="no-print fixed left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F172A]/95 border border-slate-700/80 shadow-xl backdrop-blur-md"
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

        <div className="w-px h-5 bg-slate-700 mx-0.5" />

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
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
            isFullscreen
              ? 'bg-amber-400 text-slate-950'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
          }`}
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Exit Full</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
