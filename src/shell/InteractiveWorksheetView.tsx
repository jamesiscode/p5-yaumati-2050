import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Check,
  CheckCircle2,
  Eraser,
  GripVertical,
  Lock,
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
  WorksheetAnswers,
} from '../lessons/activeLesson';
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
  studentMode,
  onChangeStudentMode,
  memberNames,
  onChangeMemberNames,
  track,
  onChangeTrack,
  answers,
  onChangeAnswer,
  onBatchReplaceAnswers,
  isTeacherView = true,
  readOnly = false,
  unlockedSections = ALL_SECTIONS,
  bonusGate = 'auto',
  timerSeconds,
  onBonusCompleted,
  onCelebrate,
  onNotify,
}) => {
  const ws = ACTIVE_WORKSHEETS[worksheetId];
  const [showKeyCheck, setShowKeyCheck] = useState<boolean>(false);
  const [teacherPreviewBonus, setTeacherPreviewBonus] = useState<boolean>(false);
  const [printMode, setPrintMode] = useState<'none' | 'blank' | 'filled'>('none');
  const [openSketchIdx, setOpenSketchIdx] = useState<Record<number, boolean>>({});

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

  // Reset per-worksheet UI toggles when switching sheets
  useEffect(() => {
    setShowKeyCheck(false);
    setOpenSketchIdx({});
    setDragChip(null);
    dragMetaRef.current = null;
  }, [worksheetId]);

  // Reset printMode cleanly after browser print dialog closes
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
    setShowKeyCheck(true);
    setTeacherPreviewBonus(true);
    onNotify?.(`Loaded Teacher Demo sample answers for ${ws.shortLabel}. Click "Wipe Clean" to reset.`);
  };

  const handleWipeClean = () => {
    SoundFX.playClick();
    onBatchReplaceAnswers({});
    setShowKeyCheck(false);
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
          // Quick tap (< 7px movement): toggle tick smoothly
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
  const displayBool = (id: string) => (isPrintBlank ? false : boolVal(answers, id));

  const freeText = displayVal(`${ws.id}_challenge_free`);
  const freeWordCount = freeText.trim() ? freeText.trim().split(/\s+/).length : 0;

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1220] px-4 py-5 print:p-0 print:bg-white print:overflow-visible">
      <div
        className={`mx-auto space-y-4 pb-10 print:pb-0 print:space-y-0 ${
          ws.isLandscapePrint ? 'max-w-[1040px]' : 'max-w-[860px]'
        }`}
      >
        {/* Interactive Studio Control Toolbar (Hidden when printing) */}
        <div className="no-print rounded-xl bg-[#111C30] border border-slate-800 p-3.5 space-y-3 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Worksheet Tabs WS 1–5 */}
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

            {/* Track Switcher (Differentiated Guided vs Challenge) */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium hidden sm:inline">Track:</span>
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

          {/* Second Row: Live Progress, Teacher Demo Controls & Dual Print */}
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

              {(worksheetId === 'ws1' || worksheetId === 'ws2') && (
                <button
                  type="button"
                  onClick={() => {
                    SoundFX.playClick();
                    setShowKeyCheck((s) => !s);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer flex items-center gap-1.5 ${
                    showKeyCheck
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{showKeyCheck ? 'Hide Check' : 'Check Answers'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleTriggerPrint('blank')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Blank</span>
              </button>
              <button
                type="button"
                onClick={() => handleTriggerPrint('filled')}
                className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Filled</span>
              </button>
            </div>
          </div>
        </div>

        {/* Crisp Paper-White Worksheet Surface (Interactive & Printable) */}
        <article className="print-sheet rounded-xl bg-white text-slate-900 border-2 border-slate-900 shadow-2xl p-6 sm:p-7 space-y-5 print:border-0 print:rounded-none print:p-2">
          {/* Worksheet Header */}
          <header className="border-b-2 border-slate-900 pb-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-semibold">
              <span>
                {schoolName} · Primary 5 NET ({ws.headerBadge})
              </span>
              <span className="font-mono text-slate-500">{ws.paperLabel}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-950 leading-tight">
              {ws.title}
            </h1>

            {/* Student / Pair / Group Meta Box */}
            <div className="rounded-lg bg-slate-50 border border-slate-300 p-3 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <strong className="text-slate-800">Mode:</strong>
                  {(
                    [
                      { id: 'solo', label: 'Individual' },
                      { id: 'pair', label: 'Pair (A & B)' },
                      { id: 'group', label: 'Group (A–E)' },
                    ] as { id: StudentMode; label: string }[]
                  ).map((m) => {
                    const checked = !isPrintBlank && studentMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        disabled={readOnly || !onChangeStudentMode}
                        onClick={() => onChangeStudentMode?.(m.id)}
                        className="inline-flex items-center gap-1.5 text-slate-800 cursor-pointer disabled:cursor-default"
                      >
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                            checked
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'bg-white border-slate-500 text-transparent'
                          }`}
                        >
                          ✓
                        </span>
                        <span className={checked ? 'font-bold' : ''}>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-4 text-slate-800">
                  <span>
                    <strong>Class:</strong>{' '}
                    <span className="font-mono font-bold underline decoration-slate-400">
                      {isPrintBlank ? '5____' : activeClass}
                    </span>
                  </span>
                  <span>
                    <strong>Date:</strong>{' '}
                    <span className="font-mono">
                      {isPrintBlank ? '____________' : todayStr}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <strong className="text-slate-800 shrink-0">
                  {studentMode === 'solo'
                    ? 'Name & Class No.:'
                    : studentMode === 'pair'
                      ? 'Pair A & B Names:'
                      : 'Group A–E Names:'}
                </strong>
                {isPrintBlank ? (
                  <span className="flex-1 border-b border-slate-500 text-slate-400">
                    &nbsp;
                  </span>
                ) : (
                  <input
                    type="text"
                    readOnly={readOnly || !onChangeMemberNames}
                    value={memberNames}
                    onChange={(e) => onChangeMemberNames?.(e.target.value)}
                    placeholder={
                      studentMode === 'solo'
                        ? 'e.g. Chan Siu Ming (12)'
                        : studentMode === 'pair'
                          ? 'A: Amy (4)   B: Ben (15)'
                          : 'A: Amy  B: Ben  C: Chloe  D: David  E: Eva'
                    }
                    className="flex-1 min-w-[220px] bg-white border-b border-slate-400 focus:border-sky-600 focus:outline-none px-1.5 py-0.5 text-slate-900 font-medium"
                  />
                )}
              </div>
            </div>
          </header>

          {/* SECTION 1: SPARK */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-3 py-1.5 rounded-md">
              <h2 className="font-display text-sm font-bold">{ws.sparkTitle}</h2>
              {!isSectionOpen('spark') && (
                <span className="text-[11px] font-mono text-amber-300 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Locked by teacher
                </span>
              )}
            </div>

            {!isSectionOpen('spark') ? (
              <div className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-xs text-slate-600 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500" />
                <span>Waiting for your teacher to unlock Section 1 (SPARK).</span>
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-600 no-print">{ws.sparkInstruction}</p>

                {/* WS 1 SPARK: 3 Place cards + optional mini sketch */}
                {worksheetId === 'ws1' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[1, 2, 3].map((num) => {
                      const fieldId = `ws1_spark_${num}`;
                      const sketchId = `ws1_spark_sketch_${num}`;
                      const sketchVal = displayVal(sketchId);
                      const isSketchOpen = !!openSketchIdx[num] || !!sketchVal;
                      return (
                        <div
                          key={num}
                          className="rounded-lg border border-slate-400 bg-slate-50/70 p-2.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <label
                              htmlFor={fieldId}
                              className="text-xs font-bold text-slate-800"
                            >
                              Place {num}:
                            </label>
                            {!readOnly && !isPrintBlank && (
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenSketchIdx((prev) => ({
                                    ...prev,
                                    [num]: !prev[num],
                                  }))
                                }
                                className="no-print text-[11px] font-semibold text-sky-700 hover:text-sky-900 flex items-center gap-1 cursor-pointer"
                              >
                                <PenTool className="w-3 h-3" />
                                <span>{isSketchOpen ? 'Hide Sketch' : 'Sketch'}</span>
                              </button>
                            )}
                          </div>
                          {isPrintBlank ? (
                            <div className="h-16 border-b border-dashed border-slate-400" />
                          ) : (
                            <input
                              id={fieldId}
                              type="text"
                              readOnly={readOnly}
                              value={displayVal(fieldId)}
                              onChange={(e) => onChangeAnswer(fieldId, e.target.value)}
                              placeholder={`e.g. ${
                                num === 1
                                  ? 'MTR Station'
                                  : num === 2
                                    ? 'Tin Hau Temple'
                                    : 'Fruit Market'
                              }`}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                            />
                          )}
                          {isSketchOpen && !isPrintBlank && (
                            <SketchBlueprintPad
                              variant="mini"
                              value={sketchVal}
                              readOnly={readOnly}
                              onChange={(img) => onChangeAnswer(sketchId, img)}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* WS 2 SPARK: 2 Stars & 1 Problem */}
                {worksheetId === 'ws2' && (
                  <div className="space-y-2">
                    {[
                      {
                        id: 'ws2_spark_1',
                        label: 'Star 1 (Great feature today):',
                        placeholder: 'e.g. Convenient MTR station and buses',
                      },
                      {
                        id: 'ws2_spark_2',
                        label: 'Star 2 (Great feature today):',
                        placeholder: 'e.g. Shaded benches and trees near Temple Square',
                      },
                      {
                        id: 'ws2_spark_3',
                        label: '1 Street Problem to Fix:',
                        placeholder: 'e.g. Narrow pavements blocked by boxes',
                      },
                    ].map((row) => (
                      <div key={row.id} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                        <label
                          htmlFor={row.id}
                          className="text-xs font-bold text-slate-800 sm:w-52 shrink-0"
                        >
                          {row.label}
                        </label>
                        {isPrintBlank ? (
                          <div className="flex-1 border-b border-slate-500 h-6" />
                        ) : (
                          <input
                            id={row.id}
                            type="text"
                            readOnly={readOnly}
                            value={displayVal(row.id)}
                            onChange={(e) => onChangeAnswer(row.id, e.target.value)}
                            placeholder={row.placeholder}
                            className="flex-1 bg-slate-50 border-b-2 border-slate-300 focus:border-sky-600 focus:bg-white focus:outline-none px-2 py-1 text-sm text-slate-900"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* WS 3 SPARK: 3 Groups of Neighbours */}
                {worksheetId === 'ws3' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[1, 2, 3].map((num) => {
                      const id = `ws3_spark_${num}`;
                      return (
                        <div key={id} className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-700">{num}.</span>
                          {isPrintBlank ? (
                            <div className="flex-1 border-b border-slate-500 h-6" />
                          ) : (
                            <input
                              type="text"
                              readOnly={readOnly}
                              value={displayVal(id)}
                              onChange={(e) => onChangeAnswer(id, e.target.value)}
                              placeholder={
                                num === 1
                                  ? 'Elderly residents'
                                  : num === 2
                                    ? 'Wheelchair users'
                                    : 'Young students'
                              }
                              className="flex-1 bg-slate-50 border-b-2 border-slate-300 focus:border-sky-600 focus:bg-white focus:outline-none px-2 py-1 text-sm text-slate-900"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* WS 4 SPARK: 3 Futuristic Wishes */}
                {worksheetId === 'ws4' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[1, 2, 3].map((num) => {
                      const id = `ws4_spark_${num}`;
                      return (
                        <div key={id} className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-sky-700">{num}.</span>
                          {isPrintBlank ? (
                            <div className="flex-1 border-b border-slate-500 h-6" />
                          ) : (
                            <input
                              type="text"
                              readOnly={readOnly}
                              value={displayVal(id)}
                              onChange={(e) => onChangeAnswer(id, e.target.value)}
                              placeholder={
                                num === 1
                                  ? 'Solar rooftop gardens'
                                  : num === 2
                                    ? 'Quiet pedestrian streets'
                                    : 'Step-free elevators'
                              }
                              className="flex-1 bg-slate-50 border-b-2 border-slate-300 focus:border-sky-600 focus:bg-white focus:outline-none px-2 py-1 text-sm text-slate-900"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* WS 5 SPARK: 60-Second Presenter Checklist */}
                {worksheetId === 'ws5' && ws.ws5Checklist && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {ws.ws5Checklist.map((item) => {
                      const checked = displayBool(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={readOnly || isPrintBlank}
                          onClick={() => {
                            SoundFX.playClick();
                            onChangeAnswer(item.id, !checked);
                          }}
                          className={`text-left rounded-lg border p-3 flex items-start gap-2.5 transition-colors cursor-pointer disabled:cursor-default ${
                            checked
                              ? 'bg-emerald-50 border-emerald-500 text-slate-900'
                              : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-slate-500'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white border-slate-500'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                          <span className="text-xs leading-snug">
                            <strong>{item.bold}</strong> {item.rest}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>

          {/* SECTION 2: DISCOVER */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-3 py-1.5 rounded-md">
              <h2 className="font-display text-sm font-bold">{ws.discoverTitle}</h2>
              {!isSectionOpen('discover') && (
                <span className="text-[11px] font-mono text-amber-300 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Locked by teacher
                </span>
              )}
            </div>

            {!isSectionOpen('discover') ? (
              <div className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-xs text-slate-600 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500" />
                <span>Waiting for your teacher to unlock Section 2 (DISCOVER).</span>
              </div>
            ) : (
              <>
                {/* WS 1 DISCOVER: Cloze + True/False */}
                {worksheetId === 'ws1' && ws.ws1Cloze && ws.ws1TrueFalse && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-800">
                        Part A: Fill in the missing letters to name each Old Yaumati landmark
                      </p>
                      <div className="space-y-2">
                        {ws.ws1Cloze.map((item, idx) => {
                          const val = displayVal(item.id);
                          const isCorrect =
                            val.trim().toLowerCase() === item.answer.toLowerCase();
                          return (
                            <div
                              key={item.id}
                              className="flex flex-wrap items-center gap-2 text-sm text-slate-800"
                            >
                              <span className="font-mono text-xs font-bold text-slate-600">
                                {idx + 1}.
                              </span>
                              <code className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-xs font-bold text-slate-900">
                                {item.masked}
                              </code>
                              {item.prefix && <span className="font-semibold">{item.prefix}</span>}
                              {isPrintBlank ? (
                                <span className="inline-block w-40 border-b border-slate-500 h-5" />
                              ) : (
                                <input
                                  type="text"
                                  readOnly={readOnly}
                                  value={val}
                                  onChange={(e) => onChangeAnswer(item.id, e.target.value)}
                                  placeholder="Type full word..."
                                  className={`w-44 px-2 py-0.5 rounded border text-sm font-semibold focus:outline-none ${
                                    showKeyCheck && val.trim()
                                      ? isCorrect
                                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                        : 'bg-amber-50 border-amber-500 text-amber-900'
                                      : 'bg-slate-50 border-slate-300 focus:border-sky-600 focus:bg-white'
                                  }`}
                                />
                              )}
                              <span className="text-xs italic text-slate-600">({item.hint})</span>
                              {showKeyCheck && !isPrintBlank && !isCorrect && (
                                <span className="no-print text-[11px] font-mono font-semibold text-amber-700">
                                  Key: {item.answer}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-200">
                      <p className="text-xs font-bold text-slate-800">
                        Part B: Choose True or False
                      </p>
                      <div className="space-y-2">
                        {ws.ws1TrueFalse.map((item, idx) => {
                          const selected = displayVal(item.id);
                          return (
                            <div
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2"
                            >
                              <span className="text-sm text-slate-800">
                                <strong>{idx + 1}.</strong> {item.statement}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {(['True', 'False'] as const).map((opt) => {
                                  const active = selected === opt;
                                  const isRightChoice = opt === item.correct;
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      disabled={readOnly || isPrintBlank}
                                      onClick={() => {
                                        SoundFX.playClick();
                                        onChangeAnswer(item.id, opt);
                                      }}
                                      className={`px-3 py-1 rounded text-xs font-bold border transition-colors cursor-pointer disabled:cursor-default ${
                                        active
                                          ? showKeyCheck
                                            ? isRightChoice
                                              ? 'bg-emerald-600 border-emerald-700 text-white'
                                              : 'bg-rose-600 border-rose-700 text-white'
                                            : 'bg-slate-900 border-slate-900 text-white'
                                          : 'bg-white border-slate-300 text-slate-700 hover:border-slate-500'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* WS 2 DISCOVER: Past vs Present Table + Street Fairness Audit */}
                {worksheetId === 'ws2' && ws.ws2Comparison && ws.ws2Fairness && (
                  <div className="space-y-4">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-100 text-slate-900">
                            <th className="border border-slate-400 p-2 text-left w-[18%]">Topic</th>
                            <th className="border border-slate-400 p-2 text-left w-[41%]">
                              In the Past (There was / were...)
                            </th>
                            <th className="border border-slate-400 p-2 text-left w-[41%]">
                              Today (Now, there is / are...)
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {ws.ws2Comparison.map((row) => (
                            <tr key={row.topic} className="align-top">
                              <td className="border border-slate-400 p-2 font-bold text-slate-900">
                                {row.topic}
                              </td>
                              <td className="border border-slate-400 p-2">
                                <span className="text-xs text-slate-600 block mb-1">
                                  {row.pastPrefix}
                                </span>
                                {isPrintBlank ? (
                                  <div className="h-6 border-b border-slate-400" />
                                ) : (
                                  <input
                                    type="text"
                                    readOnly={readOnly}
                                    value={displayVal(row.pastId)}
                                    onChange={(e) => onChangeAnswer(row.pastId, e.target.value)}
                                    placeholder={row.pastPlaceholder}
                                    className="w-full bg-slate-50 border-b border-slate-300 focus:border-sky-600 focus:bg-white focus:outline-none px-1.5 py-0.5 text-sm text-slate-900"
                                  />
                                )}
                              </td>
                              <td className="border border-slate-400 p-2">
                                <span className="text-xs text-slate-600 block mb-1">
                                  {row.presentPrefix}
                                </span>
                                {isPrintBlank ? (
                                  <div className="h-6 border-b border-slate-400" />
                                ) : (
                                  <input
                                    type="text"
                                    readOnly={readOnly}
                                    value={displayVal(row.presentId)}
                                    onChange={(e) => onChangeAnswer(row.presentId, e.target.value)}
                                    placeholder={row.presentPlaceholder}
                                    className="w-full bg-slate-50 border-b border-slate-300 focus:border-sky-600 focus:bg-white focus:outline-none px-1.5 py-0.5 text-sm text-slate-900"
                                  />
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-800">
                        Part B — Street Fairness Audit: Rate each Yaumati scene
                      </p>
                      {ws.ws2Fairness.map((item) => {
                        const selected = displayVal(item.id);
                        return (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2"
                          >
                            <span className="text-sm text-slate-800">{item.scene}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {(['Fair & Safe', 'Needs Improvement'] as const).map((opt) => {
                                const active = selected === opt;
                                const isRight = opt === item.correct;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    disabled={readOnly || isPrintBlank}
                                    onClick={() => {
                                      SoundFX.playClick();
                                      onChangeAnswer(item.id, opt);
                                    }}
                                    className={`px-2.5 py-1 rounded text-xs font-semibold border transition-colors cursor-pointer disabled:cursor-default ${
                                      active
                                        ? showKeyCheck
                                          ? isRight
                                            ? 'bg-emerald-600 border-emerald-700 text-white'
                                            : 'bg-rose-600 border-rose-700 text-white'
                                          : 'bg-slate-900 border-slate-900 text-white'
                                        : 'bg-white border-slate-300 text-slate-700 hover:border-slate-500'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* WS 3 DISCOVER: Community Voices Table */}
                {worksheetId === 'ws3' && ws.ws3Voices && (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-slate-100 text-slate-900">
                          <th className="border border-slate-400 p-2 text-left w-[24%]">
                            Neighbour Voice
                          </th>
                          <th className="border border-slate-400 p-2 text-left w-[36%]">
                            Daily Problem in Yaumati
                          </th>
                          <th className="border border-slate-400 p-2 text-left w-[40%]">
                            What We Should Do (should / can)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {ws.ws3Voices.map((row) => (
                          <tr key={row.id} className="align-top">
                            <td className="border border-slate-400 p-2">
                              <strong className="block text-slate-950">{row.name}</strong>
                              <span className="text-xs italic text-slate-600">{row.role}</span>
                            </td>
                            <td className="border border-slate-400 p-2 text-slate-800">
                              {row.problem}
                            </td>
                            <td className="border border-slate-400 p-2">
                              <span className="text-xs font-semibold text-sky-800 block mb-1">
                                {row.starter}...
                              </span>
                              {isPrintBlank ? (
                                <div className="h-7 border-b border-slate-400" />
                              ) : (
                                <input
                                  type="text"
                                  readOnly={readOnly}
                                  value={displayVal(row.id)}
                                  onChange={(e) => onChangeAnswer(row.id, e.target.value)}
                                  placeholder={row.placeholder}
                                  className="w-full bg-slate-50 border-b border-slate-300 focus:border-sky-600 focus:bg-white focus:outline-none px-1.5 py-1 text-sm text-slate-900"
                                />
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* WS 4 DISCOVER: Target Spot + Blueprint Canvas + 3 First Conditionals */}
                {worksheetId === 'ws4' && ws.ws4Spots && ws.ws4Conditionals && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <strong className="text-slate-900">Target Spot:</strong>
                      {ws.ws4Spots.map((spot) => {
                        const active = displayVal('ws4_spot') === spot;
                        return (
                          <button
                            key={spot}
                            type="button"
                            disabled={readOnly || isPrintBlank}
                            onClick={() => {
                              SoundFX.playClick();
                              onChangeAnswer('ws4_spot', spot);
                            }}
                            className={`px-3 py-1 rounded-md border font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                              active
                                ? 'bg-sky-600 border-sky-700 text-white'
                                : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-sky-400'
                            }`}
                          >
                            {spot}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-7">
                        <SketchBlueprintPad
                          variant="blueprint"
                          value={displayVal('ws4_blueprint_img')}
                          onChange={(img) => onChangeAnswer('ws4_blueprint_img', img)}
                          readOnly={readOnly}
                          printBlank={isPrintBlank}
                          spotLabel={displayVal('ws4_spot') || undefined}
                        />
                      </div>

                      <div className="lg:col-span-5 space-y-3">
                        {ws.ws4Conditionals.map((cond) => (
                          <div
                            key={cond.id}
                            className="rounded-lg border border-slate-300 bg-slate-50/80 p-3 space-y-1.5"
                          >
                            <p className="text-xs font-bold text-slate-900">{cond.label}</p>
                            <div className="flex items-center gap-1.5 text-xs">
                              <span className="font-semibold text-sky-800 shrink-0">
                                {cond.ifPrefix}
                              </span>
                              {isPrintBlank ? (
                                <span className="flex-1 border-b border-slate-500 h-5" />
                              ) : (
                                <input
                                  type="text"
                                  readOnly={readOnly}
                                  value={displayVal(cond.ifFieldId)}
                                  onChange={(e) => onChangeAnswer(cond.ifFieldId, e.target.value)}
                                  placeholder={cond.ifPlaceholder}
                                  className="flex-1 bg-white border-b border-slate-300 focus:border-sky-600 focus:outline-none px-1.5 py-0.5 text-xs text-slate-900"
                                />
                              )}
                              <span>,</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs">
                              <span className="font-semibold text-emerald-800 shrink-0">then</span>
                              {isPrintBlank ? (
                                <span className="flex-1 border-b border-slate-500 h-5" />
                              ) : (
                                <input
                                  type="text"
                                  readOnly={readOnly}
                                  value={displayVal(cond.thenFieldId)}
                                  onChange={(e) => onChangeAnswer(cond.thenFieldId, e.target.value)}
                                  placeholder={cond.thenPlaceholder}
                                  className="flex-1 bg-white border-b border-slate-300 focus:border-emerald-600 focus:outline-none px-1.5 py-0.5 text-xs text-slate-900"
                                />
                              )}
                              <span>.</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* WS 5 DISCOVER: 2 Structured Peer Feedback Boxes */}
                {worksheetId === 'ws5' && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-600">
                      Listen to <strong>2 other presentations</strong> and write constructive peer
                      feedback:
                    </p>
                    {[1, 2].map((num) => {
                      const whoId = `ws5_fb${num}_who`;
                      const ideaId = `ws5_fb${num}_idea`;
                      const helpId = `ws5_fb${num}_help`;
                      return (
                        <div
                          key={num}
                          className="rounded-lg border border-slate-400 bg-slate-50 p-3.5 space-y-2 text-sm"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="text-xs font-bold text-slate-900">
                              Feedback {num} — Presenter / Group:
                            </strong>
                            {isPrintBlank ? (
                              <span className="w-40 border-b border-slate-500 h-5" />
                            ) : (
                              <input
                                type="text"
                                readOnly={readOnly}
                                value={displayVal(whoId)}
                                onChange={(e) => onChangeAnswer(whoId, e.target.value)}
                                placeholder={`e.g. Group ${num + 1}`}
                                className="w-52 bg-white border-b border-slate-300 focus:border-sky-600 focus:outline-none px-2 py-0.5 text-xs font-semibold text-slate-900"
                              />
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
                            <span>We like their idea to build</span>
                            {isPrintBlank ? (
                              <span className="flex-1 border-b border-slate-500 h-5" />
                            ) : (
                              <input
                                type="text"
                                readOnly={readOnly}
                                value={displayVal(ideaId)}
                                onChange={(e) => onChangeAnswer(ideaId, e.target.value)}
                                placeholder="e.g. a solar-lit pedestrian zone near Temple Street"
                                className="flex-1 min-w-[200px] bg-white border-b border-slate-300 focus:border-sky-600 focus:outline-none px-2 py-0.5 text-slate-900"
                              />
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
                            <span>because it will help</span>
                            {isPrintBlank ? (
                              <span className="flex-1 border-b border-slate-500 h-5" />
                            ) : (
                              <input
                                type="text"
                                readOnly={readOnly}
                                value={displayVal(helpId)}
                                onChange={(e) => onChangeAnswer(helpId, e.target.value)}
                                placeholder="e.g. elderly neighbours walk safely in cool shade"
                                className="flex-1 min-w-[200px] bg-white border-b border-slate-300 focus:border-sky-600 focus:outline-none px-2 py-0.5 text-slate-900"
                              />
                            )}
                            <span>.</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>

          {/* SECTION 3: WORD BANK (Auto-Tracker + Tap-to-Tick + Smartboard/Touch Drag-and-Drop) */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 text-white px-3 py-1.5 rounded-md">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-sm font-bold">{ws.wordBankTitle}</h2>
                {!readOnly && !isPrintBlank && (
                  <span className="no-print text-[11px] text-sky-300 font-normal hidden sm:inline">
                    Tap to tick · Drag onto any writing box below
                  </span>
                )}
              </div>
              {!isPrintBlank && (
                <span
                  className={`font-mono text-xs font-bold ${
                    matchedWords.size >= ws.wordBankTarget ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {matchedWords.size} / {ws.wordBankTarget}+ used
                </span>
              )}
            </div>

            {!isSectionOpen('wordbank') ? (
              <div className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-xs text-slate-600 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500" />
                <span>Waiting for your teacher to unlock Section 3 (WORD BANK).</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {ws.wordBankColumns.map((col) => (
                  <div
                    key={col.heading}
                    className="rounded-lg border border-slate-300 bg-slate-50/70 p-3 space-y-2"
                  >
                    <h3 className="text-xs font-bold text-slate-900 border-b border-slate-300 pb-1">
                      {col.heading}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {col.words.map((word) => {
                        const used = !isPrintBlank && matchedWords.has(word.toLowerCase());
                        const isDraggingThis = dragChip?.word === word;
                        return (
                          <button
                            key={word}
                            type="button"
                            disabled={readOnly || isPrintBlank}
                            onPointerDown={(e) => handleChipPointerDown(e, word)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                toggleManualWord(word);
                              }
                            }}
                            className={`touch-none select-none inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border transition-colors cursor-grab active:cursor-grabbing disabled:cursor-default ${
                              isDraggingThis
                                ? 'bg-sky-100 border-sky-500 text-sky-950 opacity-50'
                                : used
                                  ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-semibold'
                                  : 'bg-white border-slate-300 text-slate-800 hover:border-sky-500'
                            }`}
                          >
                            {!readOnly && !isPrintBlank && (
                              <GripVertical className="no-print w-3 h-3 text-slate-400 shrink-0" />
                            )}
                            <span
                              className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center text-[9px] shrink-0 ${
                                used
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-slate-400 bg-white'
                              }`}
                            >
                              {used && '✓'}
                            </span>
                            <span>{word}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SECTION 4: BIG CHALLENGE (Differentiated Guided vs Challenge Track) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-3 py-1.5 rounded-md">
              <h2 className="font-display text-sm font-bold">{ws.challengeTitle}</h2>
              <span className="font-mono text-[11px] text-sky-300">
                {track === 'guided' ? 'Guided Track (3–4★)' : 'Challenge Track (5★)'}
              </span>
            </div>

            {!isSectionOpen('challenge') ? (
              <div className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-xs text-slate-600 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500" />
                <span>Waiting for your teacher to unlock Section 4 (BIG CHALLENGE).</span>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Inline Option Indicator */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
                  <button
                    type="button"
                    disabled={readOnly || isPrintBlank}
                    onClick={() => onChangeTrack('guided')}
                    className="inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-default"
                  >
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                        !isPrintBlank && track === 'guided'
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-500 bg-white'
                      }`}
                    >
                      {!isPrintBlank && track === 'guided' && '✓'}
                    </span>
                    <span className={track === 'guided' ? 'font-bold text-slate-950' : ''}>
                      {ws.guidedOptionLabel}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={readOnly || isPrintBlank}
                    onClick={() => onChangeTrack('challenge')}
                    className="inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-default"
                  >
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                        !isPrintBlank && track === 'challenge'
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-500 bg-white'
                      }`}
                    >
                      {!isPrintBlank && track === 'challenge' && '✓'}
                    </span>
                    <span className={track === 'challenge' ? 'font-bold text-slate-950' : ''}>
                      {ws.challengeOptionLabel}
                    </span>
                  </button>
                </div>

                {/* GUIDED TRACK VIEW */}
                {track === 'guided' ? (
                  <div className="space-y-2.5">
                    {ws.guidedLines.map((line) => (
                      <div
                        key={line.id}
                        className="flex flex-wrap items-baseline gap-1.5 text-sm leading-relaxed text-slate-900 border-b border-slate-200 pb-2"
                      >
                        {line.segments.map((seg, sIdx) =>
                          seg.fieldId ? (
                            isPrintBlank ? (
                              <span
                                key={sIdx}
                                className={`inline-block border-b border-slate-600 h-5 ${
                                  seg.widthClass || 'w-48'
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
                                className={`px-2 py-0.5 text-sm font-medium text-slate-950 rounded-t focus:outline-none transition-all ${
                                  dragChip?.hoverFieldId === seg.fieldId
                                    ? 'bg-emerald-100 border-2 border-emerald-600 ring-2 ring-emerald-400/60'
                                    : dragChip
                                      ? 'bg-sky-50 border-2 border-dashed border-sky-500'
                                      : 'bg-sky-50/70 border-b-2 border-sky-400 focus:border-sky-700 focus:bg-white'
                                } ${seg.widthClass || 'w-48'}`}
                              />
                            )
                          ) : (
                            <span key={sIdx}>{seg.text}</span>
                          ),
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  /* CHALLENGE TRACK VIEW */
                  <div className="space-y-3">
                    <div className="rounded-lg bg-indigo-50 border border-indigo-200 p-3 space-y-2">
                      <p className="text-xs font-semibold text-indigo-950 leading-relaxed">
                        {ws.challengePrompt}
                      </p>
                      <div className="flex flex-wrap gap-3 text-[11px] text-indigo-900">
                        {ws.challengeChecklist.map((chk) => (
                          <span key={chk} className="inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span>{chk}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {isPrintBlank ? (
                      <div className="space-y-6 pt-3">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <div key={n} className="border-b border-slate-500 h-5" />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <textarea
                          rows={5}
                          data-wb-drop-field={`${ws.id}_challenge_free`}
                          readOnly={readOnly}
                          value={freeText}
                          onChange={(e) =>
                            onChangeAnswer(`${ws.id}_challenge_free`, e.target.value)
                          }
                          placeholder="Write your original Primary 5 paragraph here (or drag Word Bank phrases in)..."
                          className={`w-full rounded-lg p-3 text-sm text-slate-900 leading-relaxed focus:outline-none transition-all ${
                            dragChip?.hoverFieldId === `${ws.id}_challenge_free`
                              ? 'bg-emerald-50 border-2 border-emerald-600 ring-2 ring-emerald-400/60'
                              : dragChip
                                ? 'bg-indigo-50/40 border-2 border-dashed border-sky-500'
                                : 'bg-white border-2 border-slate-300 focus:border-indigo-600'
                          }`}
                        />
                        <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                          <span>Word count: {freeWordCount} words</span>
                          <span>Target: 35+ words &amp; {ws.wordBankTarget}+ Word Bank words</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Star Check Self-Rating */}
                <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                  <strong className="text-slate-900 mr-1">Star Check:</strong>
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
                        disabled={readOnly || isPrintBlank}
                        onClick={() => {
                          SoundFX.playSuccess();
                          onChangeAnswer(`${ws.id}_stars`, st.val);
                        }}
                        className={`px-2.5 py-1 rounded-md border font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-default ${
                          active
                            ? 'bg-amber-400 border-amber-500 text-slate-950'
                            : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-amber-400'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${active ? 'fill-slate-950' : ''}`} />
                        <span>{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* SECTION 5: EARLY-FINISHER BONUS MISSION (Differentiated Extension) */}
          <section className="pt-2">
            {isBonusUnlocked || isPrintBlank ? (
              <div className="rounded-xl border-2 border-amber-500 bg-amber-50/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <h2 className="font-display text-sm font-bold text-slate-950">
                        5. {ws.bonus.title}
                      </h2>
                      <p className="text-[11px] text-amber-900">
                        {ws.bonus.subtitle} · Est. {ws.bonus.estimatedMins}
                        {timerSeconds !== undefined && timerSeconds > 0 && !isPrintBlank
                          ? ` · Time left: ${formatShortTime(timerSeconds)}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  {bonusDone && !isPrintBlank && (
                    <span className="px-2.5 py-0.5 rounded bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" /> Bonus Complete!
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-800">{ws.bonus.prompt}</p>

                <div className="space-y-2.5">
                  {ws.bonus.fields.map((f) => (
                    <div key={f.id} className="space-y-1">
                      <label htmlFor={f.id} className="block text-xs font-bold text-slate-900">
                        {f.label}
                      </label>
                      {isPrintBlank ? (
                        <div
                          className={`border-b border-slate-500 ${f.multiline ? 'h-14' : 'h-6'}`}
                        />
                      ) : f.multiline ? (
                        <textarea
                          id={f.id}
                          data-wb-drop-field={f.id}
                          rows={2}
                          readOnly={readOnly}
                          value={displayVal(f.id)}
                          onChange={(e) => onChangeAnswer(f.id, e.target.value)}
                          placeholder={f.placeholder}
                          className={`w-full rounded-lg px-2.5 py-1.5 text-sm text-slate-900 focus:outline-none transition-all ${
                            dragChip?.hoverFieldId === f.id
                              ? 'bg-emerald-50 border-2 border-emerald-600 ring-2 ring-emerald-400/60'
                              : dragChip
                                ? 'bg-white border-2 border-dashed border-sky-500'
                                : 'bg-white border border-amber-300 focus:border-amber-600'
                          }`}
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
                          className={`w-full rounded-lg px-2.5 py-1.5 text-sm text-slate-900 focus:outline-none transition-all ${
                            dragChip?.hoverFieldId === f.id
                              ? 'bg-emerald-50 border-2 border-emerald-600 ring-2 ring-emerald-400/60'
                              : dragChip
                                ? 'bg-white border-2 border-dashed border-sky-500'
                                : 'bg-white border border-amber-300 focus:border-amber-600'
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {!readOnly && !isPrintBlank && !bonusDone && (
                  <div className="no-print flex justify-end">
                    <button
                      type="button"
                      onClick={handleFinishBonus}
                      className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Award className="w-4 h-4" />
                      <span>Submit Bonus Mission (+1 Star!)</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Locked Early-Finisher Teaser Card */
              <div className="no-print rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Early-Finisher Bonus Mission (Locked)
                    </h3>
                    <p className="text-xs text-slate-600">
                      {bonusGate === 'locked'
                        ? 'Your teacher has locked the Bonus Mission for now.'
                        : timerSeconds === 0
                          ? 'Timer finished — eyes up and tablets flat!'
                          : `Complete at least 80% of Sections 1–4 with time remaining to unlock "${ws.bonus.title}" (${progressPct}% done).`}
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
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Preview Bonus (Teacher)</span>
                  </button>
                )}
              </div>
            )}
          </section>
        </article>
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
