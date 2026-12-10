import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Hand,
  KeyRound,
  Lock,
  MessageSquare,
  Monitor,
  PauseCircle,
  PlayCircle,
  Presentation,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Tablet,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { ACTIVE_WORKSHEETS } from '../lessons/activeLesson';
import { ALLOWED_TEACHER_DOMAIN, isAuthorizedTeacherUser } from './firebase';
import { InteractiveWorksheetView } from './InteractiveWorksheetView';
import {
  clearSimulatedSubmissions,
  generateRoomCode,
  injectSimulatedStudents,
  teacherUpdateSubmission,
} from './LiveClassroomService';
import { MiniQrPreviewButton, RoomQrModal } from './RoomQrModal';
import { SoundFX } from './soundFx';
import {
  BonusGateMode,
  ClassCode,
  ClassroomRoomState,
  StudentSubmissionRecord,
  WORKSHEET_IDS,
  WorksheetId,
  WorksheetSectionKey,
} from './types';

const TEACHER_UNLOCKED_SESSION_KEY = 'classpulse_yaumati_pin_unlocked_v1';

const SECTION_LABELS: { key: WorksheetSectionKey; label: string }[] = [
  { key: 'spark', label: '1. Spark' },
  { key: 'discover', label: '2. Discover' },
  { key: 'wordbank', label: '3. Word Bank' },
  { key: 'challenge', label: '4. Challenge' },
  { key: 'bonus', label: '5. Bonus' },
];

const QUICK_NUDGES = [
  'Great Word Bank use! Keep going!',
  'Check your verb tenses carefully.',
  'Awesome empathy — try the Challenge track!',
  'Almost at 80% — Bonus Mission is right ahead!',
];

interface TeacherMonitorViewProps {
  room: ClassroomRoomState;
  submissions: StudentSubmissionRecord[];
  fbUser: User | null;
  fbConnected: boolean | null;
  activeWorksheetId: WorksheetId;
  teacherPin: string;
  onChangeTeacherPin: (pin: string) => void;
  onUpdateRoom: (patch: Partial<ClassroomRoomState>) => void;
  onResetRoomCode: (newCode: string) => void;
  onPurgeCloudData: () => Promise<void>;
  onAwardClassPoints: (cls: ClassCode, delta: number) => void;
  onSignInGoogle: () => void;
  onSignOutGoogle: () => void;
  onOpenStudentPreview: () => void;
  onCelebrate: () => void;
  onNotify: (msg: string) => void;
}

export const TeacherMonitorView: React.FC<TeacherMonitorViewProps> = ({
  room,
  submissions,
  fbUser,
  fbConnected,
  activeWorksheetId,
  teacherPin,
  onChangeTeacherPin,
  onUpdateRoom,
  onResetRoomCode,
  onPurgeCloudData,
  onAwardClassPoints,
  onSignInGoogle,
  onSignOutGoogle,
  onOpenStudentPreview,
  onCelebrate,
  onNotify,
}) => {
  const [pinUnlocked, setPinUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(TEACHER_UNLOCKED_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [editingPin, setEditingPin] = useState<boolean>(false);
  const [newPinDraft, setNewPinDraft] = useState<string>(teacherPin);
  const [confirmPurge, setConfirmPurge] = useState<boolean>(false);
  const [purging, setPurging] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);

  const [filter, setFilter] = useState<'all' | 'help' | 'bonus' | 'submitted'>('all');
  const [inspectedSubId, setInspectedSubId] = useState<string | null>(null);
  const [spotlightAnonymous, setSpotlightAnonymous] = useState<boolean>(true);
  const [nudgeTargetId, setNudgeTargetId] = useState<string | null>(null);
  const [customNudge, setCustomNudge] = useState<string>('');

  const isAuthorizedTeacher = isAuthorizedTeacherUser(fbUser);

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === teacherPin) {
      SoundFX.playSuccess();
      setPinUnlocked(true);
      setPinError('');
      try {
        sessionStorage.setItem(TEACHER_UNLOCKED_SESSION_KEY, '1');
      } catch {
        // ignore
      }
    } else {
      setPinError('Incorrect PIN. Default teacher PIN is 2050.');
    }
  };

  const handleSaveNewPin = () => {
    const clean = newPinDraft.trim().slice(0, 8);
    if (clean.length < 4) {
      onNotify('Teacher PIN should be at least 4 characters.');
      return;
    }
    onChangeTeacherPin(clean);
    setEditingPin(false);
    onNotify(`Updated Teacher PIN to ${clean}.`);
  };

  const handleConfirmPurge = async () => {
    setPurging(true);
    try {
      await onPurgeCloudData();
      setConfirmPurge(false);
    } finally {
      setPurging(false);
    }
  };

  const handleCopyStudentLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?mode=student&room=${room.roomId}`;
    try {
      await navigator.clipboard.writeText(url);
      SoundFX.playSuccess();
      onNotify(`Copied student join link for Room ${room.roomId}!`);
    } catch {
      onNotify(`Room Code: ${room.roomId} (append ?mode=student&room=${room.roomId})`);
    }
  };

  const toggleWorksheetUnlock = (wsId: WorksheetId) => {
    SoundFX.playClick();
    const has = room.unlockedWorksheets.includes(wsId);
    const next = has
      ? room.unlockedWorksheets.filter((x) => x !== wsId)
      : [...room.unlockedWorksheets, wsId];
    if (next.length === 0) {
      onNotify('Keep at least 1 worksheet unlocked.');
      return;
    }
    onUpdateRoom({ unlockedWorksheets: next });
  };

  const toggleSectionUnlock = (sec: WorksheetSectionKey) => {
    SoundFX.playClick();
    const has = room.unlockedSections.includes(sec);
    const next = has
      ? room.unlockedSections.filter((x) => x !== sec)
      : [...room.unlockedSections, sec];
    onUpdateRoom({ unlockedSections: next });
  };

  const handleToggleFreeze = () => {
    const next = !room.screenFrozen;
    if (next) SoundFX.playFreeze();
    else SoundFX.playClick();
    onUpdateRoom({ screenFrozen: next });
    onNotify(next ? 'Tablets Flat! All student screens are now frozen.' : 'Unfroze all student screens.');
  };

  const handleAwardStars = async (sub: StudentSubmissionRecord, delta: 1 | 2) => {
    const nextStars = Math.min(5, sub.starsAwarded + delta);
    await teacherUpdateSubmission(room.roomId, sub.submissionId, { starsAwarded: nextStars });
    onAwardClassPoints(sub.className, delta);
    onCelebrate();
    onNotify(`Awarded +${delta}★ to ${sub.seatOrGroup} (+${delta} pts to ${sub.className})!`);
  };

  const handleSendNudge = async (sub: StudentSubmissionRecord, message: string) => {
    const trimmed = message.trim();
    if (!trimmed) return;
    SoundFX.playSuccess();
    await teacherUpdateSubmission(room.roomId, sub.submissionId, { teacherNudge: trimmed });
    setNudgeTargetId(null);
    setCustomNudge('');
    onNotify(`Sent encouragement to ${sub.seatOrGroup}.`);
  };

  const handleUnlockBonusForStudent = async (sub: StudentSubmissionRecord) => {
    SoundFX.playReveal();
    await teacherUpdateSubmission(room.roomId, sub.submissionId, { bonusUnlocked: true });
    onNotify(`Unlocked Early-Finisher Bonus Mission for ${sub.seatOrGroup}!`);
  };

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((s) => {
      if (filter === 'help') return s.needHelp;
      if (filter === 'bonus') return s.bonusUnlocked || s.bonusCompleted;
      if (filter === 'submitted') return s.submitted;
      return true;
    });
  }, [submissions, filter]);

  const helpCount = submissions.filter((s) => s.needHelp).length;
  const submittedCount = submissions.filter((s) => s.submitted).length;
  const bonusCount = submissions.filter((s) => s.bonusUnlocked || s.bonusCompleted).length;

  const inspectedSub = useMemo(
    () => submissions.find((s) => s.submissionId === inspectedSubId) || null,
    [submissions, inspectedSubId],
  );

  const spotlightSub = useMemo(
    () =>
      room.spotlightSubmissionId
        ? submissions.find((s) => s.submissionId === room.spotlightSubmissionId) || null
        : null,
    [submissions, room.spotlightSubmissionId],
  );

  // Teacher PIN Lock Gate
  if (!pinUnlocked) {
    return (
      <main className="flex-1 overflow-y-auto bg-[#0B1220] flex items-center justify-center p-6">
        <form
          onSubmit={handleVerifyPin}
          className="max-w-md w-full rounded-2xl bg-[#111C30] border border-slate-700 p-7 space-y-5 shadow-2xl"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-300 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">Teacher Command Center</h2>
              <p className="text-xs text-slate-400">Enter Teacher PIN to monitor &amp; control student tablets</p>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="teacher-pin-input" className="block text-xs font-semibold text-slate-300">
              Teacher PIN <span className="text-slate-500 font-normal">(Default: 2050)</span>
            </label>
            <input
              id="teacher-pin-input"
              type="password"
              inputMode="numeric"
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter 4-digit PIN..."
              className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-sky-400 focus:outline-none px-4 py-3 font-mono text-lg tracking-widest text-white"
            />
            {pinError && <p className="text-xs text-rose-400 font-medium">{pinError}</p>}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpenStudentPreview}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Tablet className="w-4 h-4" />
              <span>Student Join View</span>
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm cursor-pointer"
            >
              Unlock Monitor
            </button>
          </div>
        </form>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto bg-[#0B1220] px-5 py-5">
      <div className="max-w-7xl mx-auto space-y-5 pb-10">
        {/* Top Row: Live Room Code + Sync + Tablets Flat Freeze */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Room Identity & Join Card */}
          <div className="lg:col-span-7 rounded-2xl bg-[#111C30] border border-slate-800 p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <MiniQrPreviewButton roomId={room.roomId} onClick={() => setShowQrModal(true)} />
                <div>
                  <p className="text-xs font-semibold text-sky-400">Live Classroom Room Code</p>
                  <div className="flex flex-wrap items-center gap-2.5 mt-1">
                    <span className="font-mono text-4xl font-bold tracking-widest text-white">
                      {room.roomId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyStudentLink}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Link</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        SoundFX.playClick();
                        onResetRoomCode(generateRoomCode());
                      }}
                      title="Generate new 4-digit room code"
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenStudentPreview}
                  className="px-3.5 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Tablet className="w-4 h-4" />
                  <span>Open Student View</span>
                </button>
                {editingPin ? (
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
                    <input
                      type="text"
                      value={newPinDraft}
                      onChange={(e) => setNewPinDraft(e.target.value)}
                      className="w-16 bg-transparent font-mono text-xs text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveNewPin}
                      className="text-xs font-bold text-emerald-400 cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setNewPinDraft(teacherPin);
                      setEditingPin(true);
                    }}
                    className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
                  >
                    PIN: {teacherPin}
                  </button>
                )}
              </div>
            </div>

            {/* HK PDPO Cloud Sync & Privacy Strip */}
            <div className="space-y-2.5 pt-3 border-t border-slate-800 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-slate-300">
                  <ShieldCheck
                    className={`w-4 h-4 shrink-0 ${
                      isAuthorizedTeacher && fbConnected ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  />
                  {isAuthorizedTeacher && fbUser ? (
                    <span>
                      School Cloud Active (<strong className="text-white">{fbUser.email}</strong>) ·
                      Students join by Room Code (No Login)
                    </span>
                  ) : (
                    <span>
                      HK PDPO Protected · Sign in with{' '}
                      <strong className="text-sky-300">{ALLOWED_TEACHER_DOMAIN}</strong> for
                      cross-device student iPads
                    </span>
                  )}
                </div>

                {isAuthorizedTeacher ? (
                  <button
                    type="button"
                    onClick={onSignOutGoogle}
                    className="text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    Sign Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSignInGoogle}
                    className="px-3 py-1 rounded-md bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 font-semibold cursor-pointer"
                  >
                    Teacher School Sign-In
                  </button>
                )}
              </div>

              {/* HK PDPO DPP2 Data Retention Control */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/70">
                <span className="text-[11px] text-slate-400">
                  Student data is restricted strictly to verified school teachers — third parties
                  cannot access it.
                </span>
                {confirmPurge ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-rose-300">
                      Erase all Room {room.roomId} submissions?
                    </span>
                    <button
                      type="button"
                      disabled={purging}
                      onClick={handleConfirmPurge}
                      className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer"
                    >
                      {purging ? 'Erasing...' : 'Yes, Erase Now'}
                    </button>
                    <button
                      type="button"
                      disabled={purging}
                      onClick={() => setConfirmPurge(false)}
                      className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[11px] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmPurge(true)}
                    className="px-2.5 py-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/40 text-rose-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>End Session &amp; Erase Cloud Data</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Master Attention & Pace Control Card */}
          <div className="lg:col-span-5 rounded-2xl bg-[#111C30] border border-slate-800 p-5 flex flex-col justify-between gap-3">
            <button
              type="button"
              onClick={handleToggleFreeze}
              className={`w-full py-3.5 px-4 rounded-xl font-display text-base font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer border-2 ${
                room.screenFrozen
                  ? 'bg-rose-500 hover:bg-rose-400 border-rose-300 text-white shadow-lg shadow-rose-950/50'
                  : 'bg-amber-400 hover:bg-amber-300 border-amber-300 text-slate-950'
              }`}
            >
              {room.screenFrozen ? (
                <>
                  <PlayCircle className="w-5 h-5" />
                  <span>TABLETS FROZEN — CLICK TO RESUME</span>
                </>
              ) : (
                <>
                  <PauseCircle className="w-5 h-5" />
                  <span>TABLETS FLAT! FREEZE ALL SCREENS</span>
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  SoundFX.playClick();
                  onUpdateRoom({ followTeacherSlide: !room.followTeacherSlide });
                }}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  room.followTeacherSlide
                    ? 'bg-sky-500/15 border-sky-400/50 text-sky-100'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Presentation className="w-4 h-4 text-sky-400" />
                  <span className="font-mono text-[11px] font-bold">
                    {room.followTeacherSlide ? 'LOCKED' : 'FREE'}
                  </span>
                </div>
                <p className="text-xs font-semibold mt-1.5">Slide Pace Sync</p>
              </button>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-[11px] text-slate-400 font-semibold mb-1.5">Bonus Mission Gate</p>
                <div className="grid grid-cols-3 gap-1 text-[10px] font-bold">
                  {(
                    [
                      { id: 'auto', label: 'Auto' },
                      { id: 'locked', label: 'Lock' },
                      { id: 'open', label: 'Open' },
                    ] as { id: BonusGateMode; label: string }[]
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        SoundFX.playClick();
                        onUpdateRoom({ bonusGate: g.id });
                      }}
                      className={`py-1 rounded cursor-pointer ${
                        room.bonusGate === g.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progressive Worksheet & Section Unlock Bar */}
        <div className="rounded-xl bg-[#111C30] border border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 mr-1">Unlocked Worksheets:</span>
            {WORKSHEET_IDS.map((wsId) => {
              const open = room.unlockedWorksheets.includes(wsId);
              return (
                <button
                  key={wsId}
                  type="button"
                  onClick={() => toggleWorksheetUnlock(wsId)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 cursor-pointer transition-colors ${
                    open
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                      : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {open ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  <span>{wsId.toUpperCase()}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 mr-1">Worksheet Sections:</span>
            {SECTION_LABELS.map((sec) => {
              const open = room.unlockedSections.includes(sec.key);
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => toggleSectionUnlock(sec.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 cursor-pointer transition-colors ${
                    open
                      ? 'bg-sky-500/15 border-sky-400/50 text-sky-200'
                      : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {open ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Student Monitor Grid Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mr-2">
              <Monitor className="w-5 h-5 text-sky-400" />
              <span>Live Student Screens ({submissions.length})</span>
            </h2>

            {(
              [
                { id: 'all', label: `All (${submissions.length})` },
                { id: 'help', label: `Need Help (${helpCount})` },
                { id: 'bonus', label: `Bonus Ready (${bonusCount})` },
                { id: 'submitted', label: `Submitted (${submittedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  filter === tab.id
                    ? tab.id === 'help' && helpCount > 0
                      ? 'bg-rose-500 text-white'
                      : 'bg-sky-500 text-slate-950'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                SoundFX.playReveal();
                injectSimulatedStudents(room.roomId, room.activeClass, activeWorksheetId);
                onNotify(
                  `Simulated 4 live ${room.activeClass} student screens on ${activeWorksheetId.toUpperCase()}!`,
                );
              }}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/50 text-indigo-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Simulate 4 Sample Students</span>
            </button>

            {submissions.some((s) => s.submissionId.startsWith('sim_')) && (
              <button
                type="button"
                onClick={() => {
                  SoundFX.playClick();
                  clearSimulatedSubmissions(room.roomId);
                  onNotify('Cleared simulated demo students.');
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Demo</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Student Cards Grid */}
        {filteredSubmissions.length === 0 ? (
          <div className="rounded-2xl bg-[#111C30] border border-dashed border-slate-700 p-10 text-center space-y-3">
            <Monitor className="w-9 h-9 text-slate-500 mx-auto" />
            <h3 className="font-display text-lg font-bold text-white">
              Waiting for Student Tablets to Join Room {room.roomId}
            </h3>
            <p className="text-sm text-slate-400 max-w-lg mx-auto">
              Students can open the join link with Room Code <strong className="font-mono text-sky-300">{room.roomId}</strong>, or click <strong>Simulate 4 Sample Students</strong> above to rehearse live monitoring, spotlighting, and star rewards right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredSubmissions.map((sub) => {
              const wsDef = ACTIVE_WORKSHEETS[sub.worksheetId];
              const isSpotlighted = room.spotlightSubmissionId === sub.submissionId;
              const hasBlueprint =
                typeof sub.answers.ws4_blueprint_img === 'string' &&
                sub.answers.ws4_blueprint_img.startsWith('data:image');
              const sampleSnippet = Object.entries(sub.answers)
                .filter(
                  ([k, v]) =>
                    typeof v === 'string' &&
                    !v.startsWith('data:image') &&
                    !k.endsWith('_stars') &&
                    v.trim().length > 8,
                )
                .map(([, v]) => v as string)
                .slice(-1)[0];

              return (
                <article
                  key={sub.submissionId}
                  className={`rounded-2xl bg-[#111C30] border-2 p-4 flex flex-col justify-between gap-3.5 transition-all ${
                    sub.needHelp
                      ? 'border-rose-500 shadow-lg shadow-rose-950/30'
                      : isSpotlighted
                        ? 'border-amber-400 shadow-lg shadow-amber-950/30'
                        : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Card Top Header */}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-sky-300">
                            {sub.className} · {sub.seatOrGroup}
                          </span>
                          <span className="font-mono text-[10px] font-bold uppercase text-slate-400">
                            {sub.mode} · {wsDef.shortLabel}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-white truncate mt-0.5">
                          {sub.memberNames}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {sub.needHelp && (
                          <span className="px-2 py-0.5 rounded bg-rose-500 text-white text-[10px] font-bold flex items-center gap-1">
                            <Hand className="w-3 h-3" /> Help
                          </span>
                        )}
                        {sub.submitted && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Done
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress & Metrics */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">
                          {sub.track === 'challenge' ? 'Challenge (5★)' : 'Guided (3–4★)'} ·{' '}
                          Word Bank <strong className="text-white">{sub.wordBankCount}/3+</strong>
                        </span>
                        <span className="font-mono font-bold text-white">{sub.progressPct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            sub.progressPct >= 80 ? 'bg-emerald-400' : 'bg-sky-400'
                          }`}
                          style={{ width: `${sub.progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Live Work Preview Snippet */}
                    <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-xs text-slate-300 min-h-[44px] flex items-center justify-between gap-2">
                      <span className="line-clamp-2 leading-snug">
                        {sampleSnippet
                          ? `“${sampleSnippet}”`
                          : 'Opened worksheet — starting Section 1...'}
                      </span>
                      {hasBlueprint && (
                        <span className="shrink-0 font-mono text-[10px] text-emerald-300 font-bold">
                          [Blueprint]
                        </span>
                      )}
                    </div>

                    {/* Bonus & Stars Summary */}
                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <span
                        className={`flex items-center gap-1 font-medium ${
                          sub.bonusCompleted
                            ? 'text-emerald-300'
                            : sub.bonusUnlocked
                              ? 'text-amber-300'
                              : 'text-slate-500'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {sub.bonusCompleted
                          ? 'Bonus Complete!'
                          : sub.bonusUnlocked
                            ? 'Bonus Unlocked'
                            : 'Bonus Locked'}
                      </span>

                      <span className="font-mono font-bold text-amber-300 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-300" />
                        {sub.starsAwarded} / 5
                      </span>
                    </div>
                  </div>

                  {/* Card Action Bar */}
                  <div className="pt-2.5 border-t border-slate-800 space-y-2">
                    <div className="grid grid-cols-4 gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          SoundFX.playClick();
                          setInspectedSubId(sub.submissionId);
                        }}
                        className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          SoundFX.playReveal();
                          onUpdateRoom({
                            spotlightSubmissionId: isSpotlighted ? '' : sub.submissionId,
                          });
                        }}
                        className={`py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                          isSpotlighted
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Spot</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAwardStars(sub, 1)}
                        className="py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 font-mono font-bold cursor-pointer"
                        title={`Award +1 Star & +1 Class Point to ${sub.className}`}
                      >
                        +1★
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAwardStars(sub, 2)}
                        className="py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 font-mono font-bold cursor-pointer"
                        title={`Award +2 Stars & +2 Class Points to ${sub.className}`}
                      >
                        +2★
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setNudgeTargetId(
                            nudgeTargetId === sub.submissionId ? null : sub.submissionId,
                          )
                        }
                        className="text-[11px] font-semibold text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>Send Nudge</span>
                      </button>

                      {!sub.bonusUnlocked && (
                        <button
                          type="button"
                          onClick={() => handleUnlockBonusForStudent(sub)}
                          className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                        >
                          <Unlock className="w-3 h-3" />
                          <span>Unlock Bonus</span>
                        </button>
                      )}
                    </div>

                    {/* Inline Quick Nudge Popover */}
                    {nudgeTargetId === sub.submissionId && (
                      <div className="rounded-xl bg-slate-950 border border-slate-700 p-2.5 space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {QUICK_NUDGES.map((msg) => (
                            <button
                              key={msg}
                              type="button"
                              onClick={() => handleSendNudge(sub, msg)}
                              className="text-left px-2 py-1 rounded bg-slate-800 hover:bg-sky-600 text-[11px] text-slate-200 hover:text-white cursor-pointer"
                            >
                              {msg}
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={customNudge}
                            onChange={(e) => setCustomNudge(e.target.value)}
                            placeholder="Custom tip..."
                            className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-sky-400"
                          />
                          <button
                            type="button"
                            onClick={() => handleSendNudge(sub, customNudge)}
                            className="px-2.5 py-1 rounded bg-sky-500 text-slate-950 font-bold text-xs cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Inspect Student Submission Modal */}
      {inspectedSub && (
        <div
          className="fixed inset-0 z-70 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectedSubId(null)}
        >
          <div
            className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-[#0D1628] border border-slate-700 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#080E1A] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Live Inspect: {inspectedSub.memberNames}
                </h3>
                <p className="text-xs text-slate-400">
                  {inspectedSub.className} · {inspectedSub.seatOrGroup} ·{' '}
                  {inspectedSub.worksheetId.toUpperCase()} · {inspectedSub.progressPct}% Complete
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAwardStars(inspectedSub, 1)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  +1★ &amp; +1 {inspectedSub.className}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateRoom({ spotlightSubmissionId: inspectedSub.submissionId });
                    setInspectedSubId(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Spotlight on Board
                </button>
                <button
                  type="button"
                  onClick={() => setInspectedSubId(null)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <InteractiveWorksheetView
                worksheetId={inspectedSub.worksheetId}
                schoolName={room.schoolName}
                activeClass={inspectedSub.className}
                studentMode={inspectedSub.mode}
                memberNames={inspectedSub.memberNames}
                track={inspectedSub.track}
                onChangeTrack={() => {}}
                answers={inspectedSub.answers}
                onChangeAnswer={() => {}}
                onBatchReplaceAnswers={() => {}}
                isTeacherView={true}
                readOnly={true}
                bonusGate={inspectedSub.bonusUnlocked ? 'open' : 'locked'}
              />
            </div>
          </div>
        </div>
      )}

      {/* Whole-Class Board Spotlight Modal */}
      {spotlightSub && (
        <div
          className="fixed inset-0 z-80 bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => onUpdateRoom({ spotlightSubmissionId: '' })}
        >
          <div
            className="w-full max-w-5xl max-h-[94vh] rounded-2xl bg-[#0D1628] border-2 border-amber-400 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-amber-400 text-slate-950 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5" />
                <div>
                  <h3 className="font-display text-lg font-bold leading-tight">
                    Class Board Spotlight:{' '}
                    {spotlightAnonymous
                      ? `${spotlightSub.className} Exemplary Work (Anonymous)`
                      : `${spotlightSub.seatOrGroup} — ${spotlightSub.memberNames}`}
                  </h3>
                  <p className="text-xs font-semibold opacity-80">
                    {ACTIVE_WORKSHEETS[spotlightSub.worksheetId].title} ·{' '}
                    {spotlightSub.wordBankCount} Word Bank words used
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSpotlightAnonymous((a) => !a)}
                  className="px-3 py-1.5 rounded-lg bg-slate-950/90 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {spotlightAnonymous ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Reveal Names</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide Names</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleAwardStars(spotlightSub, 2)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Celebrate +2★
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateRoom({ spotlightSubmissionId: '' })}
                  className="p-1.5 rounded-lg bg-slate-950/20 hover:bg-slate-950/30 text-slate-950 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <InteractiveWorksheetView
                worksheetId={spotlightSub.worksheetId}
                schoolName={room.schoolName}
                activeClass={spotlightSub.className}
                studentMode={spotlightSub.mode}
                memberNames={
                  spotlightAnonymous ? 'Anonymous Class Exemplar' : spotlightSub.memberNames
                }
                track={spotlightSub.track}
                onChangeTrack={() => {}}
                answers={spotlightSub.answers}
                onChangeAnswer={() => {}}
                onBatchReplaceAnswers={() => {}}
                isTeacherView={false}
                readOnly={true}
                bonusGate={spotlightSub.bonusUnlocked ? 'open' : 'locked'}
              />
            </div>
          </div>
        </div>
      )}
      <RoomQrModal
        isOpen={showQrModal}
        roomId={room.roomId}
        schoolName={room.schoolName}
        onClose={() => setShowQrModal(false)}
        onNotify={onNotify}
      />
    </main>
  );
};
