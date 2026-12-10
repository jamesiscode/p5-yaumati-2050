import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dices,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { SoundFX } from './soundFx';
import { ClassCode, StudentSubmissionRecord } from './types';

export type RandomiserRosters = Record<ClassCode, string[]>;

export interface RandomiserConfig {
  studentCount: number; // default 30
  groupCount: number; // default 6
  pairCount: number; // default 15
  rosters: RandomiserRosters;
}

export const DEFAULT_RANDOMISER_CONFIG: RandomiserConfig = {
  studentCount: 30,
  groupCount: 6,
  pairCount: 15,
  rosters: {
    '5A': [],
    '5B': [],
    '5C': [],
    '5D': [],
    '5E': [],
  },
};

const GROUP_ROLES = ['Speaker A', 'Speaker B', 'Speaker C', 'Speaker D', 'Speaker E'];
const PAIR_ROLES = ['Partner A', 'Partner B'];

interface ClassroomRandomiserModalProps {
  isOpen: boolean;
  activeClass: ClassCode;
  submissions: StudentSubmissionRecord[];
  config: RandomiserConfig;
  onChangeConfig: (next: RandomiserConfig) => void;
  onAwardPoint: (cls: ClassCode) => void;
  onClose: () => void;
}

interface PickResult {
  primary: string;
  secondary?: string;
  mode: 'student' | 'group';
}

export const ClassroomRandomiserModal: React.FC<ClassroomRandomiserModalProps> = ({
  isOpen,
  activeClass,
  submissions,
  config,
  onChangeConfig,
  onAwardPoint,
  onClose,
}) => {
  const [tab, setTab] = useState<'student' | 'group'>('student');
  const [studentSource, setStudentSource] = useState<'seats' | 'roster' | 'live'>('seats');
  const [groupSource, setGroupSource] = useState<'groups' | 'pairs' | 'live'>('groups');
  const [pickRole, setPickRole] = useState<boolean>(true);
  const [noRepeats, setNoRepeats] = useState<boolean>(true);

  const [pickedStudents, setPickedStudents] = useState<string[]>([]);
  const [pickedGroups, setPickedGroups] = useState<string[]>([]);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [displayResult, setDisplayResult] = useState<PickResult | null>(null);
  const [editingRoster, setEditingRoster] = useState<boolean>(false);
  const [rosterDraft, setRosterDraft] = useState<string>('');

  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setRosterDraft((config.rosters[activeClass] || []).join('\n'));
  }, [activeClass, config.rosters]);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
    };
  }, []);

  const studentPool = useMemo(() => {
    if (studentSource === 'roster') {
      const names = config.rosters[activeClass] || [];
      return names.filter((n) => n.trim().length > 0);
    }
    if (studentSource === 'live') {
      return submissions
        .filter((s) => s.className === activeClass || submissions.length <= 8)
        .map((s) => `${s.memberNames} (${s.seatOrGroup})`);
    }
    return Array.from({ length: config.studentCount }, (_, i) => `Student #${i + 1}`);
  }, [studentSource, config.rosters, config.studentCount, activeClass, submissions]);

  const groupPool = useMemo(() => {
    if (groupSource === 'pairs') {
      return Array.from({ length: config.pairCount }, (_, i) => `Pair ${i + 1}`);
    }
    if (groupSource === 'live') {
      return submissions
        .filter((s) => s.mode !== 'solo')
        .map((s) => `${s.seatOrGroup} — ${s.memberNames}`);
    }
    return Array.from({ length: config.groupCount }, (_, i) => `Group ${i + 1}`);
  }, [groupSource, config.groupCount, config.pairCount, submissions]);

  if (!isOpen) return null;

  const activePool = tab === 'student' ? studentPool : groupPool;
  const usedList = tab === 'student' ? pickedStudents : pickedGroups;
  const availablePool = noRepeats
    ? activePool.filter((item) => !usedList.includes(item))
    : activePool;

  const handleSpin = () => {
    if (spinning || activePool.length === 0) return;

    let poolToPick = availablePool;
    if (poolToPick.length === 0) {
      // Auto-reset cycle if everyone already had a turn
      if (tab === 'student') setPickedStudents([]);
      else setPickedGroups([]);
      poolToPick = activePool;
    }

    setSpinning(true);
    let ticks = 0;
    const totalTicks = 14;

    if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
    spinTimerRef.current = window.setInterval(() => {
      ticks += 1;
      const previewItem = poolToPick[Math.floor(Math.random() * poolToPick.length)];
      const rolePool = groupSource === 'pairs' ? PAIR_ROLES : GROUP_ROLES;
      const previewRole =
        tab === 'group' && pickRole
          ? rolePool[Math.floor(Math.random() * rolePool.length)]
          : undefined;

      setDisplayResult({ primary: previewItem, secondary: previewRole, mode: tab });
      SoundFX.playClick();

      if (ticks >= totalTicks) {
        if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
        spinTimerRef.current = null;
        const finalWinner = poolToPick[Math.floor(Math.random() * poolToPick.length)];
        const finalRole =
          tab === 'group' && pickRole
            ? rolePool[Math.floor(Math.random() * rolePool.length)]
            : undefined;

        setDisplayResult({ primary: finalWinner, secondary: finalRole, mode: tab });
        if (noRepeats) {
          if (tab === 'student') setPickedStudents((prev) => [...prev, finalWinner]);
          else setPickedGroups((prev) => [...prev, finalWinner]);
        }
        setSpinning(false);
        SoundFX.playStarAward();
      }
    }, 68);
  };

  const handleSaveRoster = () => {
    const clean = rosterDraft
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 45);
    onChangeConfig({
      ...config,
      rosters: {
        ...config.rosters,
        [activeClass]: clean,
      },
    });
    setEditingRoster(false);
    setPickedStudents([]);
    SoundFX.playSuccess();
  };

  return (
    <div
      className="no-print fixed inset-0 z-80 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#0D1628] border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#080E1A] border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-300 flex items-center justify-center">
              <Dices className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white leading-tight">
                Classroom Randomiser · {activeClass}
              </h2>
              <p className="text-xs text-slate-400">
                Press R anytime to pick a student or group fairly
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Randomiser"
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dual Mode Switcher: Student Randomiser vs Group/Pair Randomiser */}
        <div className="grid grid-cols-2 bg-[#0B1220] border-b border-slate-800 text-sm font-semibold">
          <button
            type="button"
            onClick={() => {
              SoundFX.playClick();
              setTab('student');
            }}
            className={`py-3 flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
              tab === 'student'
                ? 'border-emerald-400 text-white bg-slate-900/70'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <span>Student Randomiser</span>
          </button>
          <button
            type="button"
            onClick={() => {
              SoundFX.playClick();
              setTab('group');
            }}
            className={`py-3 flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
              tab === 'group'
                ? 'border-indigo-400 text-white bg-slate-900/70'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Group / Pair Randomiser</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Source & Count Controls */}
          {tab === 'student' ? (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111C30] border border-slate-800 rounded-xl p-3">
              <div className="flex items-center gap-1 bg-slate-950 rounded-lg p-1 text-xs font-semibold">
                {(
                  [
                    { id: 'seats', label: `Class Nos (1–${config.studentCount})` },
                    { id: 'roster', label: `${activeClass} Roster (${(config.rosters[activeClass] || []).length})` },
                    { id: 'live', label: `Live Room (${submissions.length})` },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      SoundFX.playClick();
                      setStudentSource(s.id);
                    }}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                      studentSource === s.id
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {studentSource === 'seats' && (
                <div className="flex items-center gap-2 text-xs">
                  <label htmlFor="rand-stu-count" className="text-slate-400 font-medium">
                    Class size:
                  </label>
                  <input
                    id="rand-stu-count"
                    type="number"
                    min={1}
                    max={45}
                    value={config.studentCount}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(45, Number(e.target.value) || 30));
                      onChangeConfig({ ...config, studentCount: val });
                      setPickedStudents([]);
                    }}
                    className="w-16 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 font-mono text-white text-center"
                  />
                </div>
              )}

              {studentSource === 'roster' && (
                <button
                  type="button"
                  onClick={() => setEditingRoster((o) => !o)}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-semibold cursor-pointer"
                >
                  {editingRoster ? 'Close Editor' : `Edit ${activeClass} Names`}
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111C30] border border-slate-800 rounded-xl p-3">
              <div className="flex items-center gap-1 bg-slate-950 rounded-lg p-1 text-xs font-semibold">
                {(
                  [
                    { id: 'groups', label: `Groups (1–${config.groupCount})` },
                    { id: 'pairs', label: `Pairs (1–${config.pairCount})` },
                    { id: 'live', label: 'Live Pairs/Groups' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      SoundFX.playClick();
                      setGroupSource(s.id);
                    }}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                      groupSource === s.id
                        ? 'bg-indigo-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {groupSource !== 'live' && (
                <div className="flex items-center gap-2 text-xs">
                  <label htmlFor="rand-grp-count" className="text-slate-400 font-medium">
                    Total:
                  </label>
                  <input
                    id="rand-grp-count"
                    type="number"
                    min={2}
                    max={20}
                    value={groupSource === 'pairs' ? config.pairCount : config.groupCount}
                    onChange={(e) => {
                      const val = Math.max(2, Math.min(20, Number(e.target.value) || 6));
                      onChangeConfig(
                        groupSource === 'pairs'
                          ? { ...config, pairCount: val }
                          : { ...config, groupCount: val },
                      );
                      setPickedGroups([]);
                    }}
                    className="w-16 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 font-mono text-white text-center"
                  />
                </div>
              )}
            </div>
          )}

          {/* Optional Class Roster Editor */}
          {tab === 'student' && studentSource === 'roster' && editingRoster && (
            <div className="rounded-xl bg-slate-900 border border-slate-700 p-3.5 space-y-2">
              <p className="text-xs font-semibold text-slate-300">
                Paste {activeClass} first names or class numbers (one per line — stored locally only):
              </p>
              <textarea
                rows={5}
                value={rosterDraft}
                onChange={(e) => setRosterDraft(e.target.value)}
                placeholder={'1. Amy\n2. Ben\n3. Chloe\n...'}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 p-2.5 text-xs text-white font-mono focus:outline-none focus:border-sky-400"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingRoster(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveRoster}
                  className="px-4 py-1.5 rounded-lg bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Save {activeClass} Roster
                </button>
              </div>
            </div>
          )}

          {/* Main Winner Stage Display */}
          <div className="rounded-2xl bg-gradient-to-br from-[#13223B] to-[#0B1325] border-2 border-slate-700 p-7 text-center space-y-3 min-h-[185px] flex flex-col items-center justify-center">
            {activePool.length === 0 ? (
              <p className="text-sm text-slate-400">
                {tab === 'student' && studentSource === 'roster'
                  ? `No names in ${activeClass} roster yet — click "Edit ${activeClass} Names" above.`
                  : 'No live students/groups joined yet — switch to Class Nos or Groups above!'}
              </p>
            ) : displayResult && displayResult.mode === tab ? (
              <>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-sky-400">
                  {spinning
                    ? 'Picking...'
                    : tab === 'student'
                      ? `${activeClass} Selected Student`
                      : `${activeClass} Selected Team`}
                </span>
                <p
                  className={`font-display text-4xl sm:text-5xl font-bold text-white leading-tight transition-transform ${
                    spinning ? 'scale-95 opacity-80' : 'scale-100 anim-pop'
                  }`}
                >
                  {displayResult.primary}
                </p>
                {displayResult.secondary && (
                  <p className="font-mono text-lg font-bold text-amber-300">
                    {displayResult.secondary}
                  </p>
                )}
              </>
            ) : (
              <>
                <Sparkles className="w-8 h-8 text-sky-400/70" />
                <p className="font-display text-2xl font-bold text-slate-200">
                  Ready to pick from {availablePool.length} {tab === 'student' ? 'students' : 'teams'}
                </p>
                <p className="text-xs text-slate-400">
                  Click Spin below to select fairly with sound effects
                </p>
              </>
            )}
          </div>

          {/* Options Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noRepeats}
                  onChange={(e) => setNoRepeats(e.target.checked)}
                  className="rounded border-slate-600 accent-sky-400"
                />
                <span>
                  No repeats ({availablePool.length}/{activePool.length} left)
                </span>
              </label>

              {tab === 'group' && (
                <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pickRole}
                    onChange={(e) => setPickRole(e.target.checked)}
                    className="rounded border-slate-600 accent-amber-400"
                  />
                  <span>Also pick speaker role ({groupSource === 'pairs' ? 'A / B' : 'A–E'})</span>
                </label>
              )}
            </div>

            {usedList.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  SoundFX.playClick();
                  if (tab === 'student') setPickedStudents([]);
                  else setPickedGroups([]);
                }}
                className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset turns ({usedList.length})</span>
              </button>
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleSpin}
              disabled={spinning || activePool.length === 0}
              className={`flex-1 py-3 px-6 rounded-xl font-display text-base font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 transition-colors ${
                tab === 'student'
                  ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                  : 'bg-indigo-400 hover:bg-indigo-300 text-slate-950'
              }`}
            >
              <Shuffle className="w-5 h-5" />
              <span>
                {spinning
                  ? 'Spinning...'
                  : tab === 'student'
                    ? 'Pick Random Student'
                    : 'Pick Random Group'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                SoundFX.playSuccess();
                onAwardPoint(activeClass);
              }}
              className="py-3 px-4 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-amber-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>+1 Pt to {activeClass}</span>
            </button>
          </div>

          {/* Picked History Strip */}
          {usedList.length > 0 && (
            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-400">Already picked this round:</p>
              <div className="flex flex-wrap gap-1.5">
                {usedList.map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-300 font-mono"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
