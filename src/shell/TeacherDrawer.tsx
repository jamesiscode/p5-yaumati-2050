import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  EyeOff,
  FileJson,
  FileSpreadsheet,
  FileText,
  Globe,
  Lock,
  PauseCircle,
  Pencil,
  PlayCircle,
  Presentation,
  QrCode,
  RotateCcw,
  School,
  Sliders,
  Tablet,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import {
  ACTIVE_LESSON_EDIT_META,
  ACTIVE_UNIT_CONFIG,
  getSlideText,
} from '../lessons/activeLesson';
import type { RandomiserConfig } from './ClassroomRandomiserModal';
import { RoomQrModal } from './RoomQrModal';
import {
  ClassroomBackupJson,
  exportCustomizationsJson,
  exportOfflineHtml,
  exportPowerPointDeck,
  exportSubmissionsCsv,
  parseCustomizationsJson,
} from './exportDeck';
import { SoundFX } from './soundFx';
import {
  BonusGateMode,
  ClassPointsMap,
  ClassroomRoomState,
  LessonId,
  LessonManifest,
  SlideTeacherNote,
  StudentSubmissionRecord,
  WORKSHEET_IDS,
  WorksheetId,
  WorksheetSectionKey,
} from './types';

type DrawerTab = 'guide' | 'controls' | 'edit' | 'export';

const SECTION_CHIPS: { key: WorksheetSectionKey; label: string }[] = [
  { key: 'spark', label: 'Spark' },
  { key: 'discover', label: 'Discover' },
  { key: 'wordbank', label: 'Word Bank' },
  { key: 'challenge', label: 'Challenge' },
  { key: 'bonus', label: 'Bonus' },
];

interface TeacherDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeLesson: LessonManifest;
  currentSlide: number;
  totalSlides: number;
  currentNote: SlideTeacherNote;
  deletedSlides: Set<number>;
  deletedByLesson: Record<LessonId, Set<number>>;
  schoolName: string;
  onChangeSchoolName: (name: string) => void;
  textOverrides: Record<string, string>;
  onChangeTextOverride: (key: string, value: string) => void;
  onResetSlideOverrides: (keys: string[]) => void;
  onResetAllOverrides: () => void;
  room: ClassroomRoomState;
  submissions: StudentSubmissionRecord[];
  classPoints: ClassPointsMap;
  teacherPin: string;
  randomiserConfig: RandomiserConfig;
  onImportBackup: (backup: ClassroomBackupJson) => void;
  onUpdateRoom: (patch: Partial<ClassroomRoomState>) => void;
  onSelectLesson: (id: LessonId) => void;
  onOpenStudentPreview: () => void;
  onSkipSlide: () => void;
  onRestoreAllSlides: () => void;
  onNotify: (msg: string) => void;
}

export const TeacherDrawer: React.FC<TeacherDrawerProps> = ({
  isOpen,
  onClose,
  activeLesson,
  currentSlide,
  totalSlides,
  currentNote,
  deletedSlides,
  deletedByLesson,
  schoolName,
  onChangeSchoolName,
  textOverrides,
  onChangeTextOverride,
  onResetSlideOverrides,
  onResetAllOverrides,
  room,
  submissions,
  classPoints,
  teacherPin,
  randomiserConfig,
  onImportBackup,
  onUpdateRoom,
  onSelectLesson,
  onOpenStudentPreview,
  onSkipSlide,
  onRestoreAllSlides,
  onNotify,
}) => {
  const [tab, setTab] = useState<DrawerTab>('guide');
  const [exportBusy, setExportBusy] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const editFields = ACTIVE_LESSON_EDIT_META[activeLesson.id]?.[currentSlide] || [];

  const toggleWsLock = (wsId: WorksheetId) => {
    SoundFX.playClick();
    const open = room.unlockedWorksheets.includes(wsId);
    const next = open
      ? room.unlockedWorksheets.filter((x) => x !== wsId)
      : [...room.unlockedWorksheets, wsId];
    if (next.length === 0) {
      onNotify('Keep at least one worksheet unlocked.');
      return;
    }
    onUpdateRoom({ unlockedWorksheets: next });
  };

  const toggleSecLock = (sec: WorksheetSectionKey) => {
    SoundFX.playClick();
    const open = room.unlockedSections.includes(sec);
    const next = open
      ? room.unlockedSections.filter((x) => x !== sec)
      : [...room.unlockedSections, sec];
    onUpdateRoom({ unlockedSections: next });
  };

  const handleExportPptx = async (scope: 'current' | 'all') => {
    setExportBusy(scope === 'all' ? 'pptx_all' : 'pptx_cur');
    try {
      const count = await exportPowerPointDeck({
        scope,
        activeLessonId: activeLesson.id,
        schoolName,
        textOverrides,
        deletedByLesson,
      });
      SoundFX.playSuccess();
      onNotify(`Exported PowerPoint (${count} slides + speaker notes)!`);
    } catch {
      onNotify('Could not generate PowerPoint file.');
    } finally {
      setExportBusy(null);
    }
  };

  const handleExportHtml = async () => {
    setExportBusy('html');
    try {
      const ok = await exportOfflineHtml({
        schoolName,
        textOverrides,
        classPoints,
        deletedByLesson,
        randomiserConfig,
      });
      if (ok) {
        SoundFX.playSuccess();
        onNotify('Exported standalone Offline HTML presentation!');
      } else {
        onNotify('Offline HTML template is generated during production build.');
      }
    } catch {
      onNotify('Could not export Offline HTML file.');
    } finally {
      setExportBusy(null);
    }
  };

  const handleExportJson = () => {
    SoundFX.playSuccess();
    exportCustomizationsJson({
      schoolName,
      textOverrides,
      deletedByLesson,
      classPoints,
      teacherPin,
      randomiserConfig,
    });
    onNotify('Exported classroom settings & customizations (.json)!')
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseCustomizationsJson(text);
      if (!parsed) {
        onNotify('Invalid JSON backup file. Please choose a Yaumati 2050 .json export.');
        return;
      }
      SoundFX.playSuccess();
      onImportBackup(parsed);
    };
    reader.onerror = () => onNotify('Could not read selected file.');
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    SoundFX.playSuccess();
    exportSubmissionsCsv({
      roomId: room.roomId,
      schoolName,
      submissions,
      classPoints,
    });
    onNotify(`Downloaded CSV report (${submissions.length} student records).`);
  };

  return (
    <aside
      aria-label="Teacher and HK EDB Guide"
      className={`no-print fixed top-0 right-0 w-[420px] max-w-[94vw] h-screen bg-[#0D1628] text-slate-100 z-60 border-l border-slate-800 shadow-2xl flex flex-col transition-transform duration-200 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Drawer Header */}
      <div className="px-4 py-3.5 bg-[#080E1A] border-b border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-bold text-white">Teacher &amp; EDB Guide</h3>
          <p className="text-xs text-slate-400">
            {activeLesson.shortLabel} · Slide {currentSlide + 1}/{totalSlides} · Press N to toggle
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Teacher Guide"
          className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 4 Clean Tabs */}
      <div className="grid grid-cols-4 bg-[#0B1220] border-b border-slate-800 text-xs font-semibold">
        {(
          [
            { id: 'guide', label: 'Guide', icon: BookOpen },
            { id: 'controls', label: 'Controls', icon: Sliders },
            { id: 'edit', label: 'Edit Text', icon: Pencil },
            { id: 'export', label: 'Export', icon: Download },
          ] as { id: DrawerTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                SoundFX.playClick();
                setTab(t.id);
              }}
              className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-sky-400 text-white bg-slate-900/60'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Drawer Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* TAB 1: SLIDE TEACHING GUIDE */}
        {tab === 'guide' && (
          <>
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-sky-400 font-semibold">
                  Slide {currentSlide + 1} / {totalSlides}
                </span>
                <span className="font-mono text-amber-300 font-semibold">{currentNote.mins}</span>
              </div>
              <h4 className="font-display text-lg font-bold text-white">{currentNote.title}</h4>
              <div>
                <p className="text-xs font-semibold text-sky-300 mb-1">HK EDB Curriculum Focus</p>
                <p className="text-sm text-slate-200 leading-snug">{currentNote.edbFocus}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-300 mb-1">
                  Teacher Cue &amp; Classroom Tip
                </p>
                <p className="text-sm text-slate-100 leading-relaxed">{currentNote.teacherCue}</p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-800">
                <div className="rounded-lg bg-slate-900/80 p-2.5">
                  <p className="text-[11px] font-bold text-emerald-300 mb-1">Support (3★)</p>
                  <p className="text-xs text-slate-300 leading-snug">{currentNote.supportTip}</p>
                </div>
                <div className="rounded-lg bg-slate-900/80 p-2.5">
                  <p className="text-[11px] font-bold text-indigo-300 mb-1">Stretch (5★)</p>
                  <p className="text-xs text-slate-300 leading-snug">{currentNote.stretchTip}</p>
                </div>
              </div>
              {currentNote.answerKey && (
                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2.5">
                  <p className="text-[11px] font-bold text-emerald-300 mb-0.5">Answer Key</p>
                  <p className="text-xs text-slate-100">{currentNote.answerKey}</p>
                </div>
              )}
              {currentNote.offlineCardRef && (
                <p className="text-xs text-slate-400">
                  Offline fallback:{' '}
                  <strong className="text-slate-200">
                    Laminated Visual Card #{currentNote.offlineCardRef}
                  </strong>
                </p>
              )}
            </div>

            <div className="rounded-xl bg-[#161F31] border border-amber-400/30 p-4 space-y-1.5">
              <p className="text-xs font-bold text-amber-300">
                {ACTIVE_UNIT_CONFIG.catholicValuesTitle}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {ACTIVE_UNIT_CONFIG.catholicValuesCopy}
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={onSkipSlide}
                className="w-full py-2 px-3 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>Skip This Slide in {activeLesson.shortLabel}</span>
              </button>
              {deletedSlides.size > 0 && (
                <button
                  type="button"
                  onClick={onRestoreAllSlides}
                  className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Skipped Slides ({deletedSlides.size})</span>
                </button>
              )}
            </div>
          </>
        )}

        {/* TAB 2: QUICK CLASSROOM CONTROLS */}
        {tab === 'controls' && (
          <div className="space-y-4">
            {/* Instant Freeze & Student View */}
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">Live Room Code</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-sky-300 tracking-widest">
                    {room.roomId}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      SoundFX.playClick();
                      setShowQrModal(true);
                    }}
                    className="px-2 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Show QR</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !room.screenFrozen;
                  if (next) SoundFX.playFreeze();
                  else SoundFX.playClick();
                  onUpdateRoom({ screenFrozen: next });
                  onNotify(next ? 'Tablets Flat! Student screens frozen.' : 'Student screens resumed.');
                }}
                className={`w-full py-2.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 cursor-pointer ${
                  room.screenFrozen
                    ? 'bg-rose-500 hover:bg-rose-400 text-white'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                }`}
              >
                {room.screenFrozen ? (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    <span>Resume Student Tablets</span>
                  </>
                ) : (
                  <>
                    <PauseCircle className="w-4 h-4" />
                    <span>Tablets Flat! Freeze All Screens</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    SoundFX.playClick();
                    onUpdateRoom({ followTeacherSlide: !room.followTeacherSlide });
                  }}
                  className={`py-2 px-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    room.followTeacherSlide
                      ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  <Presentation className="w-3.5 h-3.5" />
                  <span>Pace: {room.followTeacherSlide ? 'Synced' : 'Free'}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenStudentPreview}
                  className="py-2 px-2.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>Student View</span>
                </button>
              </div>
            </div>

            {/* Quick Lesson Switcher */}
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-2.5">
              <p className="text-xs font-bold text-slate-300">Switch Lesson (L1–L5)</p>
              <div className="grid grid-cols-5 gap-1.5">
                {ACTIVE_UNIT_CONFIG.lessons.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      SoundFX.playClick();
                      onSelectLesson(l.id);
                    }}
                    className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      l.id === activeLesson.id
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {l.id.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Worksheet & Section Locks */}
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-3">
              <div>
                <p className="text-xs font-bold text-slate-300 mb-2">Unlocked Worksheets</p>
                <div className="flex flex-wrap gap-1.5">
                  {WORKSHEET_IDS.map((wsId) => {
                    const open = room.unlockedWorksheets.includes(wsId);
                    return (
                      <button
                        key={wsId}
                        type="button"
                        onClick={() => toggleWsLock(wsId)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold border flex items-center gap-1 cursor-pointer ${
                          open
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                            : 'bg-slate-900 border-slate-700 text-slate-500'
                        }`}
                      >
                        {open ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        <span>{wsId.toUpperCase()}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-300 mb-2">Unlocked Sections</p>
                <div className="flex flex-wrap gap-1.5">
                  {SECTION_CHIPS.map((s) => {
                    const open = room.unlockedSections.includes(s.key);
                    return (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => toggleSecLock(s.key)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold border flex items-center gap-1 cursor-pointer ${
                          open
                            ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                            : 'bg-slate-900 border-slate-700 text-slate-500'
                        }`}
                      >
                        {open ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        <span>{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-300 mb-1.5">Early-Finisher Bonus Gate</p>
                <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                  {(
                    [
                      { id: 'auto', label: 'Auto (≥80%)' },
                      { id: 'locked', label: 'Locked' },
                      { id: 'open', label: 'Open All' },
                    ] as { id: BonusGateMode; label: string }[]
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        SoundFX.playClick();
                        onUpdateRoom({ bonusGate: g.id });
                      }}
                      className={`py-1.5 rounded-lg cursor-pointer ${
                        room.bonusGate === g.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* School Name Customizer */}
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-2">
              <label
                htmlFor="drawer-school-name"
                className="text-xs font-bold text-slate-300 flex items-center gap-1.5"
              >
                <School className="w-3.5 h-3.5 text-sky-400" />
                <span>School Name (Slides, Worksheets &amp; Exports)</span>
              </label>
              <input
                id="drawer-school-name"
                type="text"
                value={schoolName}
                onChange={(e) => onChangeSchoolName(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 focus:border-sky-400 focus:outline-none px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        )}

        {/* TAB 3: LIVE SLIDE TEXT EDITOR */}
        {tab === 'edit' && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-3">
              <div>
                <h4 className="font-display text-sm font-bold text-white">
                  Edit {activeLesson.shortLabel} · Slide {currentSlide + 1}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Changes appear immediately on the live stage and are included in PowerPoint &amp;
                  Offline HTML exports.
                </p>
              </div>

              {editFields.length === 0 ? (
                <p className="text-xs text-slate-400 bg-slate-900/70 rounded-lg p-3">
                  This slide uses structured visual layouts. Navigate to slides with editable titles
                  or prompts to customize text.
                </p>
              ) : (
                <div className="space-y-3">
                  {editFields.map((field) => {
                    const val = getSlideText(textOverrides, activeLesson.id, currentSlide, field.key);
                    return (
                      <div key={field.key} className="space-y-1">
                        <label
                          htmlFor={`edit-${field.key}`}
                          className="block text-xs font-semibold text-sky-300"
                        >
                          {field.label}
                        </label>
                        {field.multiline ? (
                          <textarea
                            id={`edit-${field.key}`}
                            rows={3}
                            value={val}
                            onChange={(e) => onChangeTextOverride(field.key, e.target.value)}
                            className="w-full rounded-lg bg-slate-900 border border-slate-700 focus:border-sky-400 focus:outline-none px-3 py-2 text-xs text-white leading-relaxed"
                          />
                        ) : (
                          <input
                            id={`edit-${field.key}`}
                            type="text"
                            value={val}
                            onChange={(e) => onChangeTextOverride(field.key, e.target.value)}
                            className="w-full rounded-lg bg-slate-900 border border-slate-700 focus:border-sky-400 focus:outline-none px-3 py-2 text-xs text-white"
                          />
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      SoundFX.playClick();
                      onResetSlideOverrides(editFields.map((f) => f.key));
                    }}
                    className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset This Slide to Default</span>
                  </button>
                </div>
              )}
            </div>

            {Object.keys(textOverrides).length > 0 && (
              <button
                type="button"
                onClick={() => {
                  SoundFX.playClick();
                  onResetAllOverrides();
                }}
                className="w-full py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-xs font-semibold cursor-pointer"
              >
                Reset All Custom Text ({Object.keys(textOverrides).length} edits)
              </button>
            )}
          </div>
        )}

        {/* TAB 4: EXPORT DECKS, CSV & EDB RUBRIC */}
        {tab === 'export' && (
          <div className="space-y-4">
            {/* PowerPoint Exports */}
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-2.5">
              <h4 className="font-display text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <span>PowerPoint Deck (.pptx)</span>
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generates an editable 16:9 PowerPoint presentation with HK EDB speaker notes,
                differentiation cards, and the rubric summary slide.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  disabled={exportBusy !== null}
                  onClick={() => handleExportPptx('current')}
                  className="py-2 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  {exportBusy === 'pptx_cur'
                    ? 'Building...'
                    : `Export ${activeLesson.shortLabel}`}
                </button>
                <button
                  type="button"
                  disabled={exportBusy !== null}
                  onClick={() => handleExportPptx('all')}
                  className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700 text-white font-semibold text-xs cursor-pointer"
                >
                  {exportBusy === 'pptx_all' ? 'Building...' : 'Full 5-Lesson Unit'}
                </button>
              </div>
            </div>

            {/* Offline HTML & CSV Reports */}
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-2.5">
              <h4 className="font-display text-sm font-bold text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-sky-400" />
                <span>Offline Backup &amp; Class Records</span>
              </h4>

              <button
                type="button"
                disabled={exportBusy !== null}
                onClick={handleExportHtml}
                className="w-full py-2.5 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {exportBusy === 'html'
                    ? 'Packaging Offline HTML...'
                    : 'Download Standalone Offline HTML'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="w-full py-2.5 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Student Progress CSV ({submissions.length} records)</span>
              </button>
            </div>

            {/* Settings Backup: Export JSON + Import JSON */}
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-2.5">
              <h4 className="font-display text-sm font-bold text-white flex items-center gap-2">
                <FileJson className="w-4 h-4 text-indigo-400" />
                <span>Customizations Backup (.json)</span>
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Save or restore school name, edited slide text, skipped slides, class points,
                teacher PIN, and randomiser rosters across devices.
              </p>
              <input
                ref={jsonInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportJsonFile}
                className="hidden"
              />
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="py-2 px-3 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-sky-400" />
                  <span>Import JSON</span>
                </button>
              </div>
            </div>

            {/* Compact HK EDB Rubric Quick Reference */}
            <div className="rounded-xl bg-[#131F35] border border-slate-700/80 p-4 space-y-2.5">
              <h4 className="font-display text-sm font-bold text-white">
                HK EDB Assessment Rubric Quick View
              </h4>
              <div className="space-y-2">
                {ACTIVE_UNIT_CONFIG.rubric.map((row) => (
                  <div
                    key={row.domain}
                    className="rounded-lg bg-slate-900/90 border border-slate-800 p-2.5 space-y-1"
                  >
                    <p className="text-xs font-bold text-sky-300">
                      {row.domain}{' '}
                      <span className="font-normal text-slate-400">({row.sublabel})</span>
                    </p>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      <strong className="text-amber-300">5★:</strong> {row.stars5}
                    </p>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      <strong className="text-emerald-300">3★:</strong> {row.stars3}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <RoomQrModal
        isOpen={showQrModal}
        roomId={room.roomId}
        schoolName={schoolName}
        onClose={() => setShowQrModal(false)}
        onNotify={onNotify}
      />
    </aside>
  );
};
