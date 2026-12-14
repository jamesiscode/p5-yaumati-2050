import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Check,
  Eraser,
  Lock,
  Maximize2,
  Minimize2,
  PenTool,
  Printer,
  Sparkles,
  Star,
  Unlock,
  Wand2,
} from 'lucide-react';
import {
  ACTIVE_WORKSHEET_SAMPLE_ANSWERS,
  ACTIVE_WORKSHEETS,
  AnswerValue,
  calculateWorksheetProgress,
  getDetectedWordBankMatches,
  GuidedLine,
  WorksheetAnswers,
} from '../lessons/activeLesson';
import {
  BrainWeightlifterSvg,
  SearchGlassSvg,
  SparkleStarSvg,
  WordBankCheckSvg,
} from '../lessons/yaumati-2050/artwork';
import { generateDemoBlueprintDataUrl, SketchBlueprintPad } from './SketchBlueprintPad';
import { SoundFX } from './soundFx';
import {
  BonusGateMode,
  ClassCode,
  StudentMode,
  WORKSHEET_IDS,
  WorksheetId,
  WorksheetSectionKey,
  WorksheetTrack,
} from './types';

interface InteractiveWorksheetViewProps {
  worksheetId: WorksheetId;
  onSelectWorksheet?: (id: WorksheetId) => void;
  schoolName: string;
  activeClass: ClassCode;
  studentMode: StudentMode;
  onChangeStudentMode?: (mode: StudentMode) => void;
  memberNames: string;
  onChangeMemberNames?: (val: string) => void;
  track: WorksheetTrack;
  onChangeTrack: (track: WorksheetTrack) => void;
  answers: WorksheetAnswers;
  onChangeAnswer: (fieldId: string, value: AnswerValue) => void;
  onBatchReplaceAnswers: (next: WorksheetAnswers) => void;
  isTeacherView?: boolean;
  readOnly?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  unlockedSections?: WorksheetSectionKey[];
  bonusGate?: BonusGateMode;
  timerSeconds?: number;
  onBonusCompleted?: () => void;
  onCelebrate?: () => void;
  onNotify?: (msg: string) => void;
}

const ALL_SECTIONS: WorksheetSectionKey[] = ['spark', 'discover', 'wordbank', 'challenge', 'bonus'];

function strVal(answers: WorksheetAnswers, id: string): string {
  const v = answers[id];
  return typeof v === 'string' ? v : '';
}

function boolVal(answers: WorksheetAnswers, id: string): boolean {
  return answers[id] === true;
}

function formatShortTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const InteractiveWorksheetView: React.FC<InteractiveWorksheetViewProps> = ({
  worksheetId,
  onSelectWorksheet,
  schoolName,
  activeClass,
  memberNames,
  onChangeMemberNames,
  track,
  onChangeTrack,
  answers,
  onChangeAnswer,
  onBatchReplaceAnswers,
  isTeacherView = true,
  readOnly = false,
  isFullscreen = false,
  onToggleFullscreen,
  unlockedSections = ALL_SECTIONS,
  bonusGate = 'auto',
  timerSeconds,
  onBonusCompleted,
  onCelebrate,
  onNotify,
}) => {
  const ws = ACTIVE_WORKSHEETS[worksheetId];
  const [teacherPreviewBonus, setTeacherPreviewBonus] = useState<boolean>(false);
  const [printMode, setPrintMode] = useState<'none' | 'blank' | 'filled'>('none');
  const [ws4View, setWs4View] = useState<'canvas' | 'pitch'>('canvas');

  // Unified Pointer-Events drag state for smartboards, tablets, styluses & mice
  const [dragChip, setDragChip] = useState<{
    word: string;
    x: number;
    y: number;
    hoverFieldId: string | null;
  } | null>(null);
  const dragMetaRef = useRef<{
    word: string;
    startX: number;
    startY: number;
    active: boolean;
    hoverFieldId: string | null;
  } | null>(null);
  const answersRef = useRef<WorksheetAnswers>(answers);
  answersRef.current = answers;

  useEffect(() => {
    setDragChip(null);
    dragMetaRef.current = null;
    setWs4View('canvas');
  }, [worksheetId]);

  useEffect(() => {
    const onAfterPrint = () => setPrintMode('none');
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  const isPrintBlank = printMode === 'blank';

  const progressPct = useMemo(
    () => calculateWorksheetProgress(ws, answers, track),
    [ws, answers, track],
  );

  const matchedWords = useMemo(
    () => getDetectedWordBankMatches(ws, answers),
    [ws, answers],
  );

  const isSectionOpen = (sec: WorksheetSectionKey) =>
    isTeacherView || unlockedSections.includes(sec);

  const bonusAutoUnlocked = progressPct >= 80 && (timerSeconds === undefined || timerSeconds > 0);
  const isBonusUnlocked =
    bonusGate === 'open' ||
    (bonusGate === 'auto' && bonusAutoUnlocked) ||
    (isTeacherView && teacherPreviewBonus);

  const bonusDone = boolVal(answers, `${ws.id}_bonus_done`);

  const todayStr = useMemo(() => {
    const d = new Date();
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  }, []);

  const handleFillSampleDemo = () => {
    SoundFX.playReveal();
    const sample = { ...ACTIVE_WORKSHEET_SAMPLE_ANSWERS[worksheetId] };
    if (worksheetId === 'ws4') {
      sample.ws4_blueprint_img = generateDemoBlueprintDataUrl();
    }
    onBatchReplaceAnswers(sample);
    setTeacherPreviewBonus(true);
    onNotify?.(`Loaded sample answers for ${ws.shortLabel}. Click "Wipe Clean" to reset.`);
  };

  const handleWipeClean = () => {
    SoundFX.playClick();
    onBatchReplaceAnswers({});
    setTeacherPreviewBonus(false);
    onNotify?.(`Wiped ${ws.shortLabel} clean — ready for live class!`);
  };

  const handleTriggerPrint = (mode: 'blank' | 'filled') => {
    SoundFX.playClick();
    setPrintMode(mode);
    window.setTimeout(() => {
      window.print();
    }, 90);
  };

  const toggleManualWord = useCallback(
    (word: string) => {
      if (readOnly) return;
      SoundFX.playClick();
      const manualKey = `${ws.id}_wb_manual`;
      const current = Array.isArray(answersRef.current[manualKey])
        ? [...(answersRef.current[manualKey] as string[])]
        : [];
      const lower = word.toLowerCase();
      const exists = current.some((w) => w.toLowerCase() === lower);
      const next = exists ? current.filter((w) => w.toLowerCase() !== lower) : [...current, word];
      onChangeAnswer(manualKey, next);
    },
    [readOnly, ws.id, onChangeAnswer],
  );

  const insertWordIntoField = useCallback(
    (fieldId: string, word: string) => {
      if (readOnly) return;
      const existing = strVal(answersRef.current, fieldId);
      const next = existing.trim() ? `${existing.trimEnd()} ${word}` : word;
      onChangeAnswer(fieldId, next);
      SoundFX.playSuccess();
    },
    [readOnly, onChangeAnswer],
  );

  const handleChipPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, word: string) => {
      if (readOnly || isPrintBlank || e.button > 0) return;
      e.preventDefault();
      dragMetaRef.current = {
        word,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        hoverFieldId: null,
      };

      const findDropFieldAt = (x: number, y: number): string | null => {
        const els = document.elementsFromPoint(x, y);
        for (const el of els) {
          const target = el.closest?.('[data-wb-drop-field]') as HTMLElement | null;
          if (target?.dataset.wbDropField) {
            return target.dataset.wbDropField;
          }
        }
        return null;
      };

      const onMove = (ev: PointerEvent) => {
        const meta = dragMetaRef.current;
        if (!meta) return;
        const dist = Math.hypot(ev.clientX - meta.startX, ev.clientY - meta.startY);
        if (!meta.active && dist >= 7) {
          meta.active = true;
        }
        if (meta.active) {
          const hoverFieldId = findDropFieldAt(ev.clientX, ev.clientY);
          meta.hoverFieldId = hoverFieldId;
          setDragChip({
            word: meta.word,
            x: ev.clientX,
            y: ev.clientY,
            hoverFieldId,
          });
        }
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
      };

      const onUp = (ev: PointerEvent) => {
        const meta = dragMetaRef.current;
        cleanup();
        dragMetaRef.current = null;
        setDragChip(null);
        if (!meta) return;

        if (!meta.active) {
          toggleManualWord(meta.word);
        } else {
          const dropField = findDropFieldAt(ev.clientX, ev.clientY) || meta.hoverFieldId;
          if (dropField) {
            insertWordIntoField(dropField, meta.word);
          }
        }
      };

      const onCancel = () => {
        cleanup();
        dragMetaRef.current = null;
        setDragChip(null);
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    },
    [readOnly, isPrintBlank, toggleManualWord, insertWordIntoField],
  );

  const handleFinishBonus = () => {
    if (readOnly) return;
    onChangeAnswer(`${ws.id}_bonus_done`, true);
    onCelebrate?.();
    onBonusCompleted?.();
    onNotify?.(`Early-Finisher Bonus Mission completed on ${ws.shortLabel}!`);
  };

  const displayVal = (id: string) => (isPrintBlank ? '' : strVal(answers, id));

  const freeText = displayVal(`${ws.id}_challenge_free`);
  const freeWordCount = freeText.trim() ? freeText.trim().split(/\s+/).length : 0;

  const renderInlineFrames = (lines: GuidedLine[]) => (
    <div className="space-y-3.5">
      {lines.map((line) => (
        <div
          key={line.id}
          className="flex flex-wrap items-baseline gap-x-1.5 gap-y-2 text-[14.5px] leading-[2] text-slate-950 font-medium"
        >
          {line.segments.map((seg, sIdx) =>
            seg.fieldId ? (
              isPrintBlank ? (
                <span
                  key={sIdx}
                  className={`inline-block border-b-[1.75px] border-dashed border-slate-700 h-5 ${
                    seg.widthClass || 'w-44'
                  }`}
                />
              ) : (
                <input
                  key={sIdx}
                  type="text"
                  data-wb-drop-field={seg.fieldId}
                  readOnly={readOnly}
                  value={displayVal(seg.fieldId)}
                  onChange={(e) => onChangeAnswer(seg.fieldId!, e.target.value)}
                  placeholder={seg.placeholder}
                  className={`px-1.5 py-0 text-[14px] font-semibold text-[#1e3a8a] focus:outline-none transition-all border-b-[1.75px] border-dashed bg-transparent ${
                    dragChip?.hoverFieldId === seg.fieldId
                      ? 'bg-emerald-100 border-emerald-700 ring-2 ring-emerald-400/50'
                      : dragChip
                        ? 'bg-sky-50 border-sky-600'
                        : 'border-slate-600 focus:border-solid focus:border-[#0f766e] focus:bg-teal-50/40'
                  } ${seg.widthClass || 'w-44'}`}
                />
              )
            ) : (
              <span key={sIdx}>{seg.text}</span>
            ),
          )}
        </div>
      ))}
    </div>
  );

  // Build balanced rows for the official 2-column lavender Word Bank table
  const wordBankRowCount = Math.max(
    ws.wordBankPairColumns[0].words.length,
    ws.wordBankPairColumns[1].words.length,
  );

  const metaNamesValue = displayVal(`${ws.id}_meta_names`) || (isPrintBlank ? '' : memberNames);
  const metaClassNoValue = displayVal(`${ws.id}_meta_classno`);
  const metaDateValue = displayVal(`${ws.id}_meta_date`) || (isPrintBlank ? '' : todayStr);
  const metaGroupValue = displayVal(`${ws.id}_meta_group`);

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1220] px-4 py-4 print:p-0 print:bg-white print:overflow-visible">
      <div
        className={`mx-auto space-y-4 pb-10 print:pb-0 print:space-y-0 ${
          isFullscreen ? 'max-w-[1560px]' : 'max-w-[1240px]'
        }`}
      >
        {/* ====================================================================
            ONLINE INTERACTIVE STUDIO BAR (Hidden when printing)
            ==================================================================== */}
        <div className="no-print rounded-xl bg-[#111C30] border border-slate-800 p-3.5 space-y-3 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {onSelectWorksheet ? (
              <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 rounded-lg p-1">
                {WORKSHEET_IDS.map((id) => {
                  const def = ACTIVE_WORKSHEETS[id];
                  const active = id === worksheetId;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        SoundFX.playClick();
                        onSelectWorksheet(id);
                      }}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-sky-500 text-slate-950'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {def.shortLabel}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-sm font-display font-bold text-white">
                {ws.shortLabel} · {ws.title}
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium hidden sm:inline">Mode:</span>
              <div className="inline-flex items-center bg-slate-900 border border-slate-700 rounded-lg p-0.5 text-xs">
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => {
                    SoundFX.playClick();
                    onChangeTrack('guided');
                  }}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                    track === 'guided'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Guided (3–4★)
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => {
                    SoundFX.playClick();
                    onChangeTrack('challenge');
                  }}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                    track === 'challenge'
                      ? 'bg-indigo-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Challenge (5★)
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Progress</span>
                <div className="w-24 h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      progressPct >= 80 ? 'bg-emerald-400' : 'bg-sky-400'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="font-mono font-bold text-white">{progressPct}%</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Word Bank</span>
                <span
                  className={`font-mono font-bold ${
                    matchedWords.size >= ws.wordBankTarget ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {matchedWords.size}/{ws.wordBankTarget}+
                </span>
                <span className="text-slate-500 hidden md:inline">
                  (Tap Word Bank to tick · drag onto any underline!)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isTeacherView && !readOnly && (
                <>
                  <button
                    type="button"
                    onClick={handleFillSampleDemo}
                    className="px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Fill Sample Answers</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleWipeClean}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Wipe Clean</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => handleTriggerPrint('blank')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Blank (A3)</span>
              </button>
              <button
                type="button"
                onClick={() => handleTriggerPrint('filled')}
                className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Filled (A3)</span>
              </button>

              {onToggleFullscreen && (
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  title="Smartboard Fullscreen (F)"
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    isFullscreen
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200'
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
                      <span>Smartboard Full</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ====================================================================
            OFFICIAL A3 LANDSCAPE 2x2 WORKSHEET SHEET (Online = Offline Twin)
            ==================================================================== */}
        <article className="print-sheet bg-white text-slate-950 rounded-md shadow-2xl px-6 py-5 sm:px-8 sm:py-6 space-y-3.5 print:space-y-2.5">
          {/* NON-NEGOTIABLE OFFICIAL 3-LINE CENTERED HEADER + STUDENT LINE */}
          <header className="pb-2.5 border-b-2 border-[#A7CBC7] space-y-2.5 text-center">
            <div className="space-y-0.5 text-[15px] font-bold leading-snug text-slate-950">
              <p>{schoolName || 'Yaumati Catholic Primary School'}</p>
              <p>Primary 5 NET Group Worksheet - Page 1</p>
              <p>{ws.paperUnitTitle}</p>
            </div>

            {/* Exact Centered Student Info Line */}
            <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1.5 text-[13.5px] font-bold text-slate-950 pt-0.5">
              <div className="inline-flex items-baseline gap-1.5">
                <span>Names:</span>
                {isPrintBlank ? (
                  <span className="inline-block w-64 sm:w-80 border-b-[1.75px] border-dashed border-slate-800 h-4" />
                ) : (
                  <input
                    type="text"
                    readOnly={readOnly}
                    value={metaNamesValue}
                    onChange={(e) => {
                      if (onChangeMemberNames) onChangeMemberNames(e.target.value);
                      onChangeAnswer(`${ws.id}_meta_names`, e.target.value);
                    }}
                    placeholder="e.g. Amy, Ben, Chloe, David"
                    className="w-60 sm:w-72 border-b-[1.75px] border-dashed border-slate-700 focus:border-solid focus:border-[#0f766e] bg-transparent px-1 py-0 text-center text-[13px] font-semibold text-[#1e3a8a] focus:outline-none"
                  />
                )}
              </div>

              <div className="inline-flex items-baseline gap-1">
                <span>Class:</span>
                {isPrintBlank ? (
                  <>
                    <span className="inline-block w-14 border-b-[1.75px] border-dashed border-slate-800 h-4" />
                    <span>( &nbsp; )</span>
                  </>
                ) : (
                  <>
                    <span className="inline-block w-12 border-b-[1.75px] border-dashed border-slate-700 text-center text-[13px] font-semibold text-[#1e3a8a]">
                      {activeClass}
                    </span>
                    <span>(</span>
                    <input
                      type="text"
                      readOnly={readOnly}
                      value={metaClassNoValue}
                      onChange={(e) => onChangeAnswer(`${ws.id}_meta_classno`, e.target.value)}
                      placeholder="no"
                      className="w-7 text-center bg-transparent text-[13px] font-semibold text-[#1e3a8a] focus:outline-none"
                    />
                    <span>)</span>
                  </>
                )}
              </div>

              <div className="inline-flex items-baseline gap-1">
                <span>Date:</span>
                {isPrintBlank ? (
                  <span className="inline-block w-28 border-b-[1.75px] border-dashed border-slate-800 h-4" />
                ) : (
                  <input
                    type="text"
                    readOnly={readOnly}
                    value={metaDateValue}
                    onChange={(e) => onChangeAnswer(`${ws.id}_meta_date`, e.target.value)}
                    className="w-24 border-b-[1.75px] border-dashed border-slate-700 focus:border-solid focus:border-[#0f766e] bg-transparent text-center text-[13px] font-semibold text-[#1e3a8a] focus:outline-none"
                  />
                )}
              </div>

              <div className="inline-flex items-baseline gap-1">
                <span>Group:</span>
                {isPrintBlank ? (
                  <span className="inline-block w-24 border-b-[1.75px] border-dashed border-slate-800 h-4" />
                ) : (
                  <input
                    type="text"
                    readOnly={readOnly}
                    value={metaGroupValue}
                    onChange={(e) => onChangeAnswer(`${ws.id}_meta_group`, e.target.value)}
                    placeholder="Group A"
                    className="w-24 border-b-[1.75px] border-dashed border-slate-700 focus:border-solid focus:border-[#0f766e] bg-transparent text-center text-[13px] font-semibold text-[#1e3a8a] focus:outline-none"
                  />
                )}
              </div>
            </div>
          </header>

          {/* ====================================================================
              2 x 2 QUADRANT GRID (SPARK | DISCOVER / BIG CHALLENGE | WORD BANK)
              ==================================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-4 print:grid-cols-2 print:gap-x-5 print:gap-y-3">
            {/* QUADRANT 1 (Top-Left): SPARK */}
            <section className="flex flex-col space-y-1.5 print-avoid-break">
              <div className="flex items-center gap-2 min-h-[38px]">
                <SparkleStarSvg className="w-8 h-8 shrink-0" />
                <h2 className="text-[14px] font-bold leading-snug text-slate-950">
                  <span>SPARK: </span>
                  <span>{ws.sparkInstruction}</span>
                </h2>
              </div>

              {!isSectionOpen('spark') ? (
                <div className="flex-1 min-h-[250px] rounded-xl border-[2.5px] border-[#6BA39E] bg-slate-50 flex items-center justify-center p-4 text-xs text-slate-600 gap-2">
                  <Lock className="w-4 h-4" />
                  <span>Waiting for teacher to unlock SPARK.</span>
                </div>
              ) : (
                <div className="flex-1 min-h-[250px] rounded-xl border-[2.5px] border-[#6BA39E] bg-white p-4 flex flex-col justify-evenly">
                  {renderInlineFrames(ws.sparkLines)}
                </div>
              )}
            </section>

            {/* QUADRANT 2 (Top-Right): DISCOVER */}
            <section className="flex flex-col space-y-1.5 print-avoid-break">
              <div className="flex items-center gap-2 min-h-[38px]">
                <SearchGlassSvg className="w-8 h-8 shrink-0" />
                <h2 className="text-[14px] font-bold leading-snug text-slate-950">
                  <span>DISCOVER: </span>
                  <span>{ws.discoverInstruction}</span>
                </h2>
              </div>

              {!isSectionOpen('discover') ? (
                <div className="flex-1 min-h-[250px] rounded-xl border-[2.5px] border-[#6BA39E] bg-slate-50 flex items-center justify-center p-4 text-xs text-slate-600 gap-2">
                  <Lock className="w-4 h-4" />
                  <span>Waiting for teacher to unlock DISCOVER.</span>
                </div>
              ) : (
                <div className="flex-1 min-h-[250px] rounded-xl border-[2.5px] border-[#6BA39E] bg-white p-4 flex flex-col justify-between gap-3">
                  {/* Pattern A (PDF #4): 4 Connected Teal Node Boxes + Summary Line */}
                  {ws.discoverMode === 'nodes4' && ws.discoverNodes && (
                    <>
                      <div className="flex items-center justify-between my-auto py-2">
                        {ws.discoverNodes.map((node, idx) => (
                          <React.Fragment key={node.id}>
                            <div
                              data-wb-drop-field={node.id}
                              className={`flex-1 h-[126px] rounded-2xl border-[3.5px] bg-white p-2 flex flex-col justify-between transition-all ${
                                dragChip?.hoverFieldId === node.id
                                  ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-400/50'
                                  : 'border-[#6BA39E]'
                              }`}
                            >
                              <div className="no-print text-center leading-tight">
                                <span className="block text-[10px] font-bold text-[#3f7570]">
                                  {node.label}
                                </span>
                                {node.clue && (
                                  <span className="block text-[9.5px] text-slate-500">
                                    {node.clue}
                                  </span>
                                )}
                              </div>

                              {isPrintBlank ? (
                                <div className="flex-1 flex flex-col items-center justify-end pb-1">
                                  <span className="text-[9.5px] font-semibold text-slate-400">
                                    {node.label}
                                  </span>
                                </div>
                              ) : (
                                <textarea
                                  rows={3}
                                  data-wb-drop-field={node.id}
                                  readOnly={readOnly}
                                  value={displayVal(node.id)}
                                  onChange={(e) => onChangeAnswer(node.id, e.target.value)}
                                  placeholder={node.placeholder}
                                  className="w-full flex-1 resize-none bg-transparent text-center text-[12.5px] font-semibold text-[#1e3a8a] leading-snug focus:outline-none placeholder:text-slate-400/80"
                                />
                              )}
                            </div>

                            {idx < ws.discoverNodes!.length - 1 && (
                              <div className="w-3 sm:w-4 h-[4px] bg-[#6BA39E] shrink-0" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>

                      {ws.discoverSummaryLine && (
                        <div className="pt-1">
                          {renderInlineFrames([ws.discoverSummaryLine])}
                        </div>
                      )}
                    </>
                  )}

                  {/* Pattern B (WS5 Showcase): 2 Structured Peer Feedback Boxes */}
                  {ws.discoverMode === 'feedback2' && (
                    <div className="flex-1 flex flex-col justify-evenly gap-2.5">
                      {[1, 2].map((num) => {
                        const whoId = `ws5_fb${num}_who`;
                        const ideaId = `ws5_fb${num}_idea`;
                        const helpId = `ws5_fb${num}_help`;
                        return (
                          <div
                            key={num}
                            className="rounded-lg border border-[#A7CBC7] bg-slate-50/40 print:bg-white p-2.5 space-y-1.5 text-[13.5px]"
                          >
                            <div className="flex flex-wrap items-baseline gap-1.5 font-semibold text-slate-950">
                              <span>Feedback {num} — Group / Name:</span>
                              {isPrintBlank ? (
                                <span className="w-40 border-b-[1.5px] border-dashed border-slate-700 h-4" />
                              ) : (
                                <input
                                  type="text"
                                  data-wb-drop-field={whoId}
                                  readOnly={readOnly}
                                  value={displayVal(whoId)}
                                  onChange={(e) => onChangeAnswer(whoId, e.target.value)}
                                  placeholder={`Group ${num + 1}`}
                                  className="w-44 border-b-[1.5px] border-dashed border-slate-600 bg-transparent px-1 text-[13px] font-semibold text-[#1e3a8a] focus:outline-none"
                                />
                              )}
                            </div>

                            <div className="flex flex-wrap items-baseline gap-1.5 text-[13px] text-slate-900">
                              <span>We like their idea to build</span>
                              {isPrintBlank ? (
                                <span className="flex-1 min-w-[140px] border-b-[1.5px] border-dashed border-slate-700 h-4" />
                              ) : (
                                <input
                                  type="text"
                                  data-wb-drop-field={ideaId}
                                  readOnly={readOnly}
                                  value={displayVal(ideaId)}
                                  onChange={(e) => onChangeAnswer(ideaId, e.target.value)}
                                  placeholder="solar street lights & wide ramps"
                                  className="flex-1 min-w-[160px] border-b-[1.5px] border-dashed border-slate-600 bg-transparent px-1 text-[13px] font-semibold text-[#1e3a8a] focus:outline-none"
                                />
                              )}
                            </div>

                            <div className="flex flex-wrap items-baseline gap-1.5 text-[13px] text-slate-900">
                              <span>because it will help</span>
                              {isPrintBlank ? (
                                <span className="flex-1 min-w-[140px] border-b-[1.5px] border-dashed border-slate-700 h-4" />
                              ) : (
                                <input
                                  type="text"
                                  data-wb-drop-field={helpId}
                                  readOnly={readOnly}
                                  value={displayVal(helpId)}
                                  onChange={(e) => onChangeAnswer(helpId, e.target.value)}
                                  placeholder="elderly neighbours stay cool and safe"
                                  className="flex-1 min-w-[160px] border-b-[1.5px] border-dashed border-slate-600 bg-transparent px-1 text-[13px] font-semibold text-[#1e3a8a] focus:outline-none"
                                />
                              )}
                              <span>.</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* QUADRANT 3 (Bottom-Left): BIG CHALLENGE */}
            <section className="flex flex-col space-y-1.5 print-avoid-break">
              <div className="flex items-center justify-between gap-2 min-h-[38px]">
                <div className="flex items-center gap-2">
                  <BrainWeightlifterSvg className="w-12 h-8 shrink-0" />
                  <h2 className="text-[14px] font-bold leading-snug text-slate-950">
                    <span>BIG CHALLENGE: </span>
                    <span>{ws.challengeInstruction}</span>
                  </h2>
                </div>

                {ws.challengeMode === 'canvas' && !isPrintBlank && (
                  <div className="no-print inline-flex items-center bg-slate-100 border border-slate-300 rounded-md p-0.5 text-[11px] font-semibold shrink-0">
                    <button
                      type="button"
                      onClick={() => setWs4View('canvas')}
                      className={`px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer ${
                        ws4View === 'canvas'
                          ? 'bg-[#6BA39E] text-white'
                          : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      <PenTool className="w-3 h-3" />
                      <span>Sketch</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setWs4View('pitch')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        ws4View === 'pitch'
                          ? 'bg-[#6BA39E] text-white'
                          : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      Pitch Script
                    </button>
                  </div>
                )}
              </div>

              {!isSectionOpen('challenge') ? (
                <div className="flex-1 min-h-[265px] rounded-xl border-[2.5px] border-[#6BA39E] bg-slate-50 flex items-center justify-center p-4 text-xs text-slate-600 gap-2">
                  <Lock className="w-4 h-4" />
                  <span>Waiting for teacher to unlock BIG CHALLENGE.</span>
                </div>
              ) : (
                <div className="flex-1 min-h-[265px] rounded-xl border-[2.5px] border-[#6BA39E] bg-white p-4 flex flex-col justify-between">
                  {/* WS4 Design Canvas Mode (matches PDF #4 large blank drawing box!) */}
                  {ws.challengeMode === 'canvas' ? (
                    ws4View === 'canvas' || isPrintBlank ? (
                      <div className="flex-1 flex flex-col gap-2">
                        {ws.ws4Spots && !isPrintBlank && (
                          <div className="no-print flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="font-bold text-slate-700">Target Spot:</span>
                            {ws.ws4Spots.map((spot) => {
                              const active = displayVal('ws4_spot') === spot;
                              return (
                                <button
                                  key={spot}
                                  type="button"
                                  disabled={readOnly}
                                  onClick={() => {
                                    SoundFX.playClick();
                                    onChangeAnswer('ws4_spot', spot);
                                  }}
                                  className={`px-2 py-0.5 rounded border font-semibold cursor-pointer ${
                                    active
                                      ? 'bg-[#6BA39E] border-[#4d847f] text-white'
                                      : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-slate-500'
                                  }`}
                                >
                                  {spot}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        <div className="flex-1 min-h-[210px]">
                          <SketchBlueprintPad
                            variant="blueprint"
                            value={displayVal('ws4_blueprint_img')}
                            onChange={(img) => onChangeAnswer('ws4_blueprint_img', img)}
                            readOnly={readOnly}
                            printBlank={isPrintBlank}
                            spotLabel={displayVal('ws4_spot') || undefined}
                          />
                        </div>
                      </div>
                    ) : track === 'guided' ? (
                      <div className="flex-1 flex flex-col justify-evenly">
                        {renderInlineFrames(ws.guidedLines)}
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col gap-2">
                        <p className="text-xs font-semibold text-slate-700">{ws.challengePrompt}</p>
                        <textarea
                          rows={5}
                          data-wb-drop-field={`${ws.id}_challenge_free`}
                          readOnly={readOnly}
                          value={freeText}
                          onChange={(e) => onChangeAnswer(`${ws.id}_challenge_free`, e.target.value)}
                          placeholder="Write your 2050 Mayor Pitch (or drag Word Bank chips here)..."
                          className="w-full flex-1 border border-slate-300 rounded-lg px-3 py-1 text-sm font-semibold text-[#1e3a8a] paper-ruled-lines focus:outline-none"
                        />
                      </div>
                    )
                  ) : track === 'guided' ? (
                    /* Guided Track: Official 3 Generous Sentence Frames inside Teal Box */
                    <div className="flex-1 flex flex-col justify-evenly">
                      {renderInlineFrames(ws.guidedLines)}
                    </div>
                  ) : (
                    /* Challenge Track: Ruled Paper Lines inside Teal Box */
                    <div className="flex-1 flex flex-col justify-between gap-2">
                      <div className="no-print flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700 bg-slate-50 rounded-md px-2.5 py-1.5 border border-slate-200">
                        <span className="font-semibold">{ws.challengePrompt}</span>
                        <span className="font-mono font-bold text-indigo-700">
                          {freeWordCount} words
                        </span>
                      </div>

                      {isPrintBlank ? (
                        <div className="space-y-7 pt-3">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <div
                              key={n}
                              className="border-b-[1.75px] border-dashed border-slate-700 h-5"
                            />
                          ))}
                        </div>
                      ) : (
                        <textarea
                          rows={6}
                          data-wb-drop-field={`${ws.id}_challenge_free`}
                          readOnly={readOnly}
                          value={freeText}
                          onChange={(e) => onChangeAnswer(`${ws.id}_challenge_free`, e.target.value)}
                          placeholder="Write on the lines (or drag Word Bank phrases onto this box)..."
                          className={`w-full flex-1 px-2 py-0.5 text-sm font-semibold text-[#1e3a8a] paper-ruled-lines focus:outline-none transition-all ${
                            dragChip?.hoverFieldId === `${ws.id}_challenge_free`
                              ? 'bg-emerald-50 ring-2 ring-emerald-500'
                              : dragChip
                                ? 'bg-sky-50/50'
                                : 'bg-white'
                          }`}
                        />
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* QUADRANT 4 (Bottom-Right): OFFICIAL 2-COLUMN LAVENDER WORD BANK */}
            <section className="flex flex-col space-y-1.5 print-avoid-break">
              <div className="flex items-center gap-2 min-h-[38px]">
                <WordBankCheckSvg className="w-9 h-8 shrink-0" />
                <h2 className="text-[14px] font-bold leading-snug text-slate-950">
                  <span>WORD BANK: </span>
                  <span>{ws.wordBankInstruction}</span>
                </h2>
              </div>

              {!isSectionOpen('wordbank') ? (
                <div className="flex-1 min-h-[265px] rounded-xl border-2 border-[#BCC3E6] bg-slate-50 flex items-center justify-center p-4 text-xs text-slate-600 gap-2">
                  <Lock className="w-4 h-4" />
                  <span>Waiting for teacher to unlock WORD BANK.</span>
                </div>
              ) : (
                <div className="flex-1 min-h-[265px] flex flex-col">
                  <table className="w-full h-full border-collapse text-center table-fixed">
                    <thead>
                      <tr className="bg-[#BCC3E6]">
                        {ws.wordBankPairColumns.map((col, cIdx) => (
                          <th
                            key={col.heading}
                            className={`w-1/2 py-2.5 px-3 text-[15px] font-bold text-slate-950 underline underline-offset-2 ${
                              cIdx === 0 ? 'border-r-[2px] border-white' : ''
                            } border-b-[2px] border-white`}
                          >
                            {col.heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: wordBankRowCount }).map((_, rIdx) => {
                        const rowBg = rIdx % 2 === 0 ? 'bg-[#E9ECF8]' : 'bg-[#D7DCF2]';
                        return (
                          <tr key={rIdx} className={rowBg}>
                            {ws.wordBankPairColumns.map((col, cIdx) => {
                              const word = col.words[rIdx] || '';
                              const used =
                                word && !isPrintBlank && matchedWords.has(word.toLowerCase());
                              const isDraggingThis = dragChip?.word === word && word !== '';
                              return (
                                <td
                                  key={`${rIdx}_${cIdx}`}
                                  className={`p-0 border-b-[2px] border-white ${
                                    cIdx === 0 ? 'border-r-[2px] border-white' : ''
                                  }`}
                                >
                                  {word ? (
                                    <button
                                      type="button"
                                      disabled={readOnly || isPrintBlank}
                                      onPointerDown={(e) => handleChipPointerDown(e, word)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault();
                                          toggleManualWord(word);
                                        }
                                      }}
                                      className={`w-full h-full py-2 px-3 flex items-center justify-center gap-1.5 text-[15px] font-medium transition-colors touch-none select-none cursor-grab active:cursor-grabbing disabled:cursor-default ${
                                        isDraggingThis
                                          ? 'bg-sky-200 text-sky-950 opacity-60'
                                          : used
                                            ? 'bg-emerald-100/90 text-emerald-950 font-bold'
                                            : 'text-slate-950 hover:bg-indigo-200/50'
                                      }`}
                                    >
                                      {used && !isPrintBlank && (
                                        <Check className="no-print w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                      )}
                                      <span>{word}</span>
                                    </button>
                                  ) : (
                                    <div className="py-2 px-3">&nbsp;</div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </article>

        {/* ====================================================================
            ONLINE COMPANION: SELF-CHECK STARS & EARLY-FINISHER BONUS (Page 2 / .no-print)
            ==================================================================== */}
        <section className="no-print rounded-xl bg-[#111C30] border border-slate-800 p-4 space-y-4">
          {/* Star Self-Rating Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <strong className="text-sky-300 font-display text-sm">My Star Self-Check:</strong>
              {(
                [
                  { val: '5', label: ws.starLabels.s5 },
                  { val: '4', label: ws.starLabels.s4 },
                  { val: '3', label: ws.starLabels.s3 },
                ] as const
              ).map((st) => {
                const active = displayVal(`${ws.id}_stars`) === st.val;
                return (
                  <button
                    key={st.val}
                    type="button"
                    disabled={readOnly}
                    onClick={() => {
                      SoundFX.playSuccess();
                      onChangeAnswer(`${ws.id}_stars`, st.val);
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-default ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${active ? 'fill-slate-950' : 'text-amber-300'}`} />
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>

            {ws.id === 'ws4' && (
              <span className="text-xs text-slate-400">
                Tip: Switch <strong className="text-white">BIG CHALLENGE</strong> above between{' '}
                <strong className="text-emerald-300">Sketch</strong> and{' '}
                <strong className="text-sky-300">Pitch Script</strong>!
              </span>
            )}
          </div>

          {/* Early-Finisher Bonus Mission */}
          {isBonusUnlocked ? (
            <div className="rounded-xl border border-dashed border-amber-400/50 bg-slate-900/80 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      Early-Finisher Bonus: {ws.bonus.title}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {ws.bonus.subtitle} · Est. {ws.bonus.estimatedMins}
                      {timerSeconds !== undefined && timerSeconds > 0
                        ? ` · Time left: ${formatShortTime(timerSeconds)}`
                        : ''}
                    </p>
                  </div>
                </div>
                {bonusDone && (
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-bold inline-flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> Bonus Complete!
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-300">{ws.bonus.prompt}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ws.bonus.fields.map((f) => (
                  <div key={f.id} className="space-y-1">
                    <label htmlFor={f.id} className="block text-xs font-semibold text-sky-300">
                      {f.label}
                    </label>
                    {f.multiline ? (
                      <textarea
                        id={f.id}
                        data-wb-drop-field={f.id}
                        rows={2}
                        readOnly={readOnly}
                        value={displayVal(f.id)}
                        onChange={(e) => onChangeAnswer(f.id, e.target.value)}
                        placeholder={f.placeholder}
                        className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm text-white focus:outline-none focus:border-amber-400"
                      />
                    ) : (
                      <input
                        id={f.id}
                        data-wb-drop-field={f.id}
                        type="text"
                        readOnly={readOnly}
                        value={displayVal(f.id)}
                        onChange={(e) => onChangeAnswer(f.id, e.target.value)}
                        placeholder={f.placeholder}
                        className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm text-white focus:outline-none focus:border-amber-400"
                      />
                    )}
                  </div>
                ))}
              </div>

              {!readOnly && !bonusDone && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleFinishBonus}
                    className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    <span>Submit Bonus Mission (+1 Star!)</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-xs font-bold text-white">
                    Early-Finisher Bonus Mission (Locked)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {bonusGate === 'locked'
                      ? 'Your teacher has locked the Bonus Mission for now.'
                      : timerSeconds === 0
                        ? 'Timer finished — eyes up and tablets flat!'
                        : `Complete 80%+ of the worksheet quadrants to unlock "${ws.bonus.title}" (${progressPct}% done).`}
                  </p>
                </div>
              </div>

              {isTeacherView && (
                <button
                  type="button"
                  onClick={() => {
                    SoundFX.playReveal();
                    setTeacherPreviewBonus(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Preview Bonus (Teacher)</span>
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Floating Smartboard / Touch Drag Preview Portal */}
      {dragChip &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={{ left: dragChip.x, top: dragChip.y }}
            className={`no-print pointer-events-none fixed z-[200] -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg font-display text-sm font-bold shadow-2xl border-2 transition-colors ${
              dragChip.hoverFieldId
                ? 'bg-emerald-500 border-white text-white scale-105'
                : 'bg-sky-500 border-white text-slate-950'
            }`}
          >
            {dragChip.hoverFieldId ? `Drop “${dragChip.word}”` : dragChip.word}
          </div>,
          document.body,
        )}
    </div>
  );
};
