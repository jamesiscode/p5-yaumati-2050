import React from 'react';
import { EyeOff, RotateCcw, X } from 'lucide-react';
import { LessonManifest, SlideTeacherNote } from './types';

interface SlideNavigatorModalProps {
  isOpen: boolean;
  lesson: LessonManifest;
  notes: SlideTeacherNote[];
  currentSlide: number;
  schoolName: string;
  deletedSlides: Set<number>;
  onClose: () => void;
  onSelectSlide: (idx: number) => void;
  onRestoreSlide: (idx: number) => void;
  onRestoreAll: () => void;
}

export const SlideNavigatorModal: React.FC<SlideNavigatorModalProps> = ({
  isOpen,
  lesson,
  notes,
  currentSlide,
  schoolName,
  deletedSlides,
  onClose,
  onSelectSlide,
  onRestoreSlide,
  onRestoreAll,
}) => {
  if (!isOpen) return null;

  const activeCount = notes.length - deletedSlides.size;

  return (
    <div
      className="fixed inset-0 z-80 flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#111B2E] border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[84vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-[#0B1220] border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold text-white">
              {lesson.shortLabel}: {lesson.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {schoolName} · {activeCount} of {notes.length} slides active · Click any slide to jump
            </p>
          </div>
          <div className="flex items-center gap-2">
            {deletedSlides.size > 0 && (
              <button
                type="button"
                onClick={onRestoreAll}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Skipped ({deletedSlides.size})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close slide navigator"
              className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto">
          {notes.map((note, idx) => {
            const isActive = idx === currentSlide;
            const isDeleted = deletedSlides.has(idx);
            return (
              <div
                key={`${note.lessonId}-${idx}`}
                className={`rounded-xl border p-3 transition-colors ${
                  isDeleted
                    ? 'border-dashed border-slate-700 bg-slate-900/40 opacity-60'
                    : isActive
                      ? 'border-sky-400 bg-sky-500/15'
                      : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                }`}
              >
                {isDeleted ? (
                  <div className="flex flex-col justify-between h-full gap-2">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span className="font-mono tabular-nums">Slide {idx + 1}</span>
                        <span className="inline-flex items-center gap-1 text-rose-400">
                          <EyeOff className="w-3 h-3" />
                          Skipped
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-400 line-through leading-snug">
                        {note.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRestoreSlide(idx)}
                      className="text-xs font-semibold text-sky-400 hover:underline text-left cursor-pointer"
                    >
                      Restore slide
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSlide(idx);
                      onClose();
                    }}
                    className="text-left w-full h-full flex flex-col justify-between cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 w-full">
                      <span className="font-mono tabular-nums text-sky-300">Slide {idx + 1}</span>
                      <span>{note.mins}</span>
                    </div>
                    <p className="font-display text-sm font-semibold text-white leading-snug">
                      {note.title}
                    </p>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
