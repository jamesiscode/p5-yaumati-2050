import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Hand,
  Lock,
  MessageSquare,
  PauseCircle,
  Presentation,
  Send,
  ShieldCheck,
  Star,
  Tablet,
  X,
} from 'lucide-react';
import {
  ACTIVE_UNIT_CONFIG,
  ACTIVE_WORKSHEETS,
  ActiveLessonSlides,
  AnswerValue,
  calculateWorksheetProgress,
  getDetectedWordBankMatches,
  OfflineCardArt,
  WorksheetAnswers,
} from '../lessons/activeLesson';
import { ensureStudentAnonymousSession } from './firebase';
import { InteractiveWorksheetView } from './InteractiveWorksheetView';
import {
  normalizeRoomCode,
  readLocalRoom,
  subscribeToRoom,
  subscribeToSingleStudentSubmission,
  upsertStudentSubmission,
} from './LiveClassroomService';
import { SoundFX } from './soundFx';
import {
  CLASS_CODES,
  ClassCode,
  ClassroomRoomState,
  StudentMode,
  StudentSubmissionRecord,
  WorksheetId,
  WorksheetTrack,
} from './types';

interface StudentViewProps {
  initialRoomCode: string;
  defaultClass: ClassCode;
  schoolName: string;
  isLocalTeacherPreview?: boolean;
  onExitToTeacher: () => void;
  onCelebrate: () => void;
  onNotify: (msg: string) => void;
}

const STUDENT_SESSION_KEY = 'classpulse_student_session_v1';

interface SavedStudentProfile {
  submissionId: string;
  roomId: string;
  className: ClassCode;
  mode: StudentMode;
  memberNames: string;
  seatOrGroup: string;
}

function makeStudentId(): string {
  return `stu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const StudentView: React.FC<StudentViewProps> = ({
  initialRoomCode,
  defaultClass,
  schoolName,
  isLocalTeacherPreview = false,
  onExitToTeacher,
  onCelebrate,
  onNotify,
}) => {
  const [profile, setProfile] = useState<SavedStudentProfile | null>(() => {
    try {
      const raw = sessionStorage.getItem(STUDENT_SESSION_KEY);
      return raw ? (JSON.parse(raw) as SavedStudentProfile) : null;
    } catch {
      return null;
    }
  });
  const [studentUid, setStudentUid] = useState<string>('');

  // Join Form State
  const [joinCode, setJoinCode] = useState<string>(initialRoomCode || '2050');
  const [joinClass, setJoinClass] = useState<ClassCode>(defaultClass);
  const [joinMode, setJoinMode] = useState<StudentMode>('pair');
  const [joinSeat, setJoinSeat] = useState<string>('Pair 1');
  const [joinNames, setJoinNames] = useState<string>('');
  const [joinError, setJoinError] = useState<string>('');
  const [joining, setJoining] = useState<boolean>(false);

  // Live Classroom State
  const [room, setRoom] = useState<ClassroomRoomState | null>(null);
  const [studentTab, setStudentTab] = useState<'worksheet' | 'slides'>('worksheet');
  const [activeWorksheetId, setActiveWorksheetId] = useState<WorksheetId>('ws1');
  const [track, setTrack] = useState<WorksheetTrack>('guided');
  const [answersByWs, setAnswersByWs] = useState<Record<WorksheetId, WorksheetAnswers>>({
    ws1: {},
    ws2: {},
    ws3: {},
    ws4: {},
    ws5: {},
  });
  const [needHelp, setNeedHelp] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [teacherStars, setTeacherStars] = useState<number>(0);
  const [teacherNudge, setTeacherNudge] = useState<string>('');
  const [teacherBonusOverride, setTeacherBonusOverride] = useState<boolean>(false);
  const [dismissedNudge, setDismissedNudge] = useState<string>('');
  const [showRefDrawer, setShowRefDrawer] = useState<boolean>(false);
  const [selfSlideIdx, setSelfSlideIdx] = useState<number>(0);

  // Stage scaler for student slide preview
  const slideWrapRef = useRef<HTMLDivElement | null>(null);
  const [slideScale, setSlideScale] = useState<number>(0.65);
  const prevFrozenRef = useRef<boolean>(false);

  // Establish silent Anonymous Firebase session when returning with a saved profile
  useEffect(() => {
    if (!profile) return;
    let active = true;
    let unsubRoom: (() => void) | null = null;
    let unsubMine: (() => void) | null = null;

    const connect = async () => {
      const sess = await ensureStudentAnonymousSession();
      if (!active) return;
      if (sess.uid) setStudentUid(sess.uid);

      unsubRoom = subscribeToRoom(profile.roomId, (nextRoom) => {
        setRoom(nextRoom);
        if (nextRoom.screenFrozen && !prevFrozenRef.current) {
          SoundFX.playFreeze();
        }
        prevFrozenRef.current = nextRoom.screenFrozen;
      });

      // HK PDPO compliant: subscribe ONLY to this student's own document
      unsubMine = subscribeToSingleStudentSubmission(
        profile.roomId,
        profile.submissionId,
        (mine) => {
          setTeacherStars(mine.starsAwarded);
          setTeacherNudge(mine.teacherNudge);
          if (mine.bonusUnlocked) setTeacherBonusOverride(true);
        },
      );
    };

    connect();
    return () => {
      active = false;
      unsubRoom?.();
      unsubMine?.();
    };
  }, [profile]);

  // Keep student's active worksheet inside unlocked list
  useEffect(() => {
    if (!room) return;
    if (room.unlockedWorksheets.length > 0 && !room.unlockedWorksheets.includes(activeWorksheetId)) {
      setActiveWorksheetId(room.unlockedWorksheets[0]);
    }
  }, [room, activeWorksheetId]);

  // Responsive 1280x720 scaling for student Slides tab
  useEffect(() => {
    if (studentTab !== 'slides') return;
    const updateScale = () => {
      const el = slideWrapRef.current;
      if (!el) return;
      const sx = (el.clientWidth - 24) / 1280;
      const sy = (el.clientHeight - 24) / 720;
      setSlideScale(Math.max(0.25, Math.min(sx, sy, 1)));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [studentTab]);

  const activeAnswers = answersByWs[activeWorksheetId];
  const wsDef = ACTIVE_WORKSHEETS[activeWorksheetId];

  const buildCurrentRecord = useCallback(
    (overrides?: { needHelp?: boolean; submitted?: boolean; bonusCompleted?: boolean }): StudentSubmissionRecord | null => {
      if (!profile) return null;
      const progressPct = calculateWorksheetProgress(wsDef, activeAnswers, track);
      const wordBankCount = getDetectedWordBankMatches(wsDef, activeAnswers).size;
      const bonusDone = Boolean(
        overrides?.bonusCompleted ?? activeAnswers[`${activeWorksheetId}_bonus_done`] === true,
      );
      return {
        submissionId: profile.submissionId,
        roomId: profile.roomId,
        studentUid: studentUid || profile.submissionId,
        className: profile.className,
        mode: profile.mode,
        memberNames: profile.memberNames,
        seatOrGroup: profile.seatOrGroup,
        worksheetId: activeWorksheetId,
        track,
        activeSection: progressPct >= 80 ? 'bonus' : progressPct >= 50 ? 'challenge' : 'discover',
        progressPct,
        wordBankCount,
        needHelp: overrides?.needHelp ?? needHelp,
        submitted: overrides?.submitted ?? submitted,
        bonusUnlocked: teacherBonusOverride || progressPct >= 80,
        bonusCompleted: bonusDone,
        starsAwarded: teacherStars,
        teacherNudge,
        answers: activeAnswers,
        updatedAtMs: Date.now(),
      };
    },
    [
      profile,
      wsDef,
      activeAnswers,
      track,
      studentUid,
      activeWorksheetId,
      needHelp,
      submitted,
      teacherBonusOverride,
      teacherStars,
      teacherNudge,
    ],
  );

  // Debounced live sync of student progress to Teacher Monitor (1.2s debounce to protect Firestore quota)
  useEffect(() => {
    if (!profile) return;
    const id = window.setTimeout(() => {
      const rec = buildCurrentRecord();
      if (rec) {
        upsertStudentSubmission(profile.roomId, rec).catch(() => {});
      }
    }, 1200);
    return () => window.clearTimeout(id);
  }, [profile, activeAnswers, activeWorksheetId, track, buildCurrentRecord]);

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = normalizeRoomCode(joinCode);
    if (code.length < 4) {
      setJoinError('Please enter your teacher’s 4-digit Room Code.');
      return;
    }
    if (!joinNames.trim()) {
      setJoinError('Please type your first name or class number.');
      return;
    }
    setJoinError('');
    setJoining(true);

    // Silent Anonymous Firebase session (Zero student login, HK PDPO compliant)
    const sess = await ensureStudentAnonymousSession();
    const uid = sess.uid || '';
    if (uid) setStudentUid(uid);

    SoundFX.playSuccess();
    const newProfile: SavedStudentProfile = {
      submissionId: makeStudentId(),
      roomId: code,
      className: joinClass,
      mode: joinMode,
      memberNames: joinNames.trim().slice(0, 120),
      seatOrGroup: joinSeat.trim().slice(0, 24) || (joinMode === 'solo' ? 'Seat 1' : 'Group 1'),
    };
    setProfile(newProfile);
    setJoining(false);
    try {
      sessionStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(newProfile));
    } catch {
      // ignore
    }

    // Load local room immediately if present
    const localRoom = readLocalRoom(code);
    if (localRoom) {
      setRoom(localRoom);
      if (localRoom.unlockedWorksheets.length > 0) {
        setActiveWorksheetId(localRoom.unlockedWorksheets[0]);
      }
    }

    // Announce student presence immediately
    const initialRec: StudentSubmissionRecord = {
      submissionId: newProfile.submissionId,
      roomId: code,
      studentUid: uid || newProfile.submissionId,
      className: newProfile.className,
      mode: newProfile.mode,
      memberNames: newProfile.memberNames,
      seatOrGroup: newProfile.seatOrGroup,
      worksheetId: localRoom?.unlockedWorksheets[0] || 'ws1',
      track: 'guided',
      activeSection: 'spark',
      progressPct: 0,
      wordBankCount: 0,
      needHelp: false,
      submitted: false,
      bonusUnlocked: false,
      bonusCompleted: false,
      starsAwarded: 0,
      teacherNudge: '',
      answers: {},
      updatedAtMs: Date.now(),
    };
    upsertStudentSubmission(code, initialRec).catch(() => {});
    onNotify(`Joined Room ${code} as ${newProfile.seatOrGroup}!`);
  };

  const handleToggleNeedHelp = () => {
    const next = !needHelp;
    setNeedHelp(next);
    SoundFX.playClick();
    const rec = buildCurrentRecord({ needHelp: next });
    if (rec && profile) {
      upsertStudentSubmission(profile.roomId, rec).catch(() => {});
    }
    onNotify(next ? 'Hand raised! Your teacher can see you need help.' : 'Hand lowered.');
  };

  const handleSubmitWorksheet = () => {
    setSubmitted(true);
    onCelebrate();
    const rec = buildCurrentRecord({ submitted: true });
    if (rec && profile) {
      upsertStudentSubmission(profile.roomId, rec).catch(() => {});
    }
    onNotify(`Submitted ${wsDef.shortLabel} to your teacher!`);
  };

  const handleAnswerChange = useCallback(
    (fieldId: string, value: AnswerValue) => {
      setAnswersByWs((prev) => ({
        ...prev,
        [activeWorksheetId]: {
          ...prev[activeWorksheetId],
          [fieldId]: value,
        },
      }));
    },
    [activeWorksheetId],
  );

  const handleBatchReplace = useCallback(
    (next: WorksheetAnswers) => {
      setAnswersByWs((prev) => ({
        ...prev,
        [activeWorksheetId]: next,
      }));
    },
    [activeWorksheetId],
  );

  // 1. JOIN SCREEN
  if (!profile) {
    return (
      <div className="min-h-screen bg-[#080E1A] text-slate-100 flex flex-col">
        <header className="h-14 px-6 bg-[#0B1220] border-b border-slate-800 flex items-center justify-between">
          <span className="font-display text-lg font-bold text-white">
            Yaumati 2050 · Student Tablet
          </span>
          {isLocalTeacherPreview && (
            <button
              type="button"
              onClick={onExitToTeacher}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Teacher View</span>
            </button>
          )}
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <form
            onSubmit={handleJoinRoom}
            className="max-w-lg w-full rounded-2xl bg-[#111C30] border border-slate-700 p-7 space-y-5 shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 flex items-center justify-center">
                <Tablet className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-white">Join Your Class</h1>
                <p className="text-xs text-slate-400">
                  {schoolName} · Primary 5 NET Interactive Unit
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  4-Digit Room Code
                </label>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                  placeholder="2050"
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-sky-400 focus:outline-none px-3.5 py-2.5 font-mono text-xl font-bold tracking-widest text-sky-300"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Your Class</label>
                <div className="grid grid-cols-5 gap-1">
                  {CLASS_CODES.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setJoinClass(cls)}
                      className={`py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        joinClass === cls
                          ? 'bg-sky-500 text-slate-950'
                          : 'bg-slate-900 border border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">Grouping Mode</label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'solo', label: 'Solo (1 Student)', defaultSeat: 'Seat 12' },
                    { id: 'pair', label: 'Pair (A & B)', defaultSeat: 'Pair 1' },
                    { id: 'group', label: 'Group (A–E)', defaultSeat: 'Group 1' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setJoinMode(m.id);
                      setJoinSeat(m.defaultSeat);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                      joinMode === m.id
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  {joinMode === 'solo' ? 'Seat No.' : joinMode === 'pair' ? 'Pair No.' : 'Group No.'}
                </label>
                <input
                  type="text"
                  value={joinSeat}
                  onChange={(e) => setJoinSeat(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-sky-400 focus:outline-none px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="col-span-2 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  First Name(s) or Class No.
                </label>
                <input
                  type="text"
                  value={joinNames}
                  onChange={(e) => setJoinNames(e.target.value)}
                  placeholder={
                    joinMode === 'solo'
                      ? 'e.g. Amy (12)'
                      : joinMode === 'pair'
                        ? 'e.g. A: Amy · B: Ben'
                        : 'e.g. A: Amy, B: Ben, C: Chloe...'
                  }
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-sky-400 focus:outline-none px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            {joinError && <p className="text-xs text-rose-400 font-medium">{joinError}</p>}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>First name or class number only — no login or full ID needed.</span>
              </span>

              <button
                type="submit"
                disabled={joining}
                className="px-6 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-slate-950 font-bold text-sm cursor-pointer"
              >
                {joining ? 'Joining...' : 'Join Classroom'}
              </button>
            </div>
          </form>
        </main>
      </div>
    );
  }

  // 2. ACTIVE STUDENT TABLET WORKSPACE
  const activeLessonId = room?.activeLessonId || 'l1';
  const activeLesson =
    ACTIVE_UNIT_CONFIG.lessons.find((l) => l.id === activeLessonId) ||
    ACTIVE_UNIT_CONFIG.lessons[0];
  const refCard =
    ACTIVE_UNIT_CONFIG.offlineCards.find((c) => c.lessonId === activeLessonId) ||
    ACTIVE_UNIT_CONFIG.offlineCards[0];

  const followLock = room?.followTeacherSlide ?? true;
  const shownSlideIndex = followLock
    ? room?.activeSlideIndex ?? 0
    : Math.min(selfSlideIdx, activeLesson.slideCount - 1);

  const unlockedWorksheets = room?.unlockedWorksheets ?? ['ws1', 'ws2', 'ws3', 'ws4', 'ws5'];
  const unlockedSections = room?.unlockedSections ?? [
    'spark',
    'discover',
    'wordbank',
    'challenge',
    'bonus',
  ];
  const effectiveBonusGate = teacherBonusOverride ? 'open' : room?.bonusGate ?? 'auto';
  const showNudge = teacherNudge && teacherNudge !== dismissedNudge;

  return (
    <div className="app-shell-root min-h-screen h-screen flex flex-col bg-[#080E1A] text-slate-100 overflow-hidden">
      {/* Compact Student Tablet Top Bar */}
      <header className="no-print h-14 px-4 sm:px-6 bg-[#0B1220] border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-sky-500/20 border border-sky-400/40 text-sky-200 shrink-0">
            ROOM {profile.roomId}
          </span>
          <div className="min-w-0 hidden sm:block">
            <p className="text-xs font-bold text-white truncate">
              {profile.className} · {profile.seatOrGroup} · {profile.memberNames}
            </p>
            <p className="text-[11px] text-slate-400 uppercase font-mono">
              {profile.mode} mode · {teacherStars}★ earned
            </p>
          </div>
        </div>

        {/* Center Tabs: Worksheet | Slides */}
        <nav className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              SoundFX.playClick();
              setStudentTab('worksheet');
            }}
            className={`px-3 py-1 rounded-md flex items-center gap-1.5 cursor-pointer ${
              studentTab === 'worksheet'
                ? 'bg-emerald-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>My Worksheet</span>
          </button>
          <button
            type="button"
            onClick={() => {
              SoundFX.playClick();
              setStudentTab('slides');
            }}
            className={`px-3 py-1 rounded-md flex items-center gap-1.5 cursor-pointer ${
              studentTab === 'slides'
                ? 'bg-sky-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Presentation className="w-3.5 h-3.5" />
            <span>Live Slides</span>
          </button>
        </nav>

        {/* Student Quick Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleNeedHelp}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              needHelp
                ? 'bg-rose-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{needHelp ? 'Help Sent' : 'Need Help'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              SoundFX.playClick();
              setShowRefDrawer((o) => !o);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline">Ref Card</span>
          </button>

          {isLocalTeacherPreview && (
            <button
              type="button"
              onClick={onExitToTeacher}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white text-xs cursor-pointer"
              title="Exit Student Tablet Preview"
            >
              Teacher
            </button>
          )}
        </div>
      </header>

      {/* Teacher Live Nudge Banner */}
      {showNudge && (
        <div className="no-print bg-amber-400 text-slate-950 px-5 py-2 flex items-center justify-between gap-3 text-xs font-bold shrink-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 shrink-0" />
            <span>Teacher Message: {teacherNudge}</span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedNudge(teacherNudge)}
            className="p-1 rounded hover:bg-amber-500/30 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STUDENT WORKSHEET TAB */}
      {studentTab === 'worksheet' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Student Unlocked Worksheets & Submit Strip */}
          <div className="no-print px-5 py-2 bg-[#0F172A] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 font-medium mr-1">Worksheets:</span>
              {(['ws1', 'ws2', 'ws3', 'ws4', 'ws5'] as WorksheetId[]).map((id) => {
                const open = unlockedWorksheets.includes(id);
                const active = id === activeWorksheetId;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!open}
                    onClick={() => {
                      SoundFX.playClick();
                      setActiveWorksheetId(id);
                      setSubmitted(false);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {!open && <Lock className="w-3 h-3" />}
                    <span>{id.toUpperCase()}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              {teacherStars > 0 && (
                <span className="font-mono text-xs font-bold text-amber-300 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-300" />
                  {teacherStars} Stars
                </span>
              )}

              <button
                type="button"
                onClick={handleSubmitWorksheet}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  submitted
                    ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-200'
                    : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                }`}
              >
                {submitted ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Submitted! (Update)</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit My Work</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <InteractiveWorksheetView
            worksheetId={activeWorksheetId}
            schoolName={room?.schoolName || schoolName}
            activeClass={profile.className}
            studentMode={profile.mode}
            memberNames={profile.memberNames}
            track={track}
            onChangeTrack={setTrack}
            answers={activeAnswers}
            onChangeAnswer={handleAnswerChange}
            onBatchReplaceAnswers={handleBatchReplace}
            isTeacherView={false}
            unlockedSections={unlockedSections}
            bonusGate={effectiveBonusGate}
            onBonusCompleted={() => {
              const rec = buildCurrentRecord({ bonusCompleted: true });
              if (rec) upsertStudentSubmission(profile.roomId, rec).catch(() => {});
            }}
            onCelebrate={onCelebrate}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* STUDENT LIVE SLIDES TAB */}
      {studentTab === 'slides' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-5 py-2 bg-[#0F172A] border-b border-slate-800 flex items-center justify-between text-xs shrink-0">
            <span className="font-semibold text-white">
              {activeLesson.shortLabel}: {activeLesson.title} — Slide {shownSlideIndex + 1} /{' '}
              {activeLesson.slideCount}
            </span>
            {followLock ? (
              <span className="font-mono text-sky-300 font-semibold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Synced with Teacher Board
              </span>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={shownSlideIndex <= 0}
                  onClick={() => setSelfSlideIdx((i) => Math.max(0, i - 1))}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white cursor-pointer flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={shownSlideIndex >= activeLesson.slideCount - 1}
                  onClick={() =>
                    setSelfSlideIdx((i) => Math.min(activeLesson.slideCount - 1, i + 1))
                  }
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white cursor-pointer flex items-center gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div
            ref={slideWrapRef}
            className="flex-1 flex items-center justify-center overflow-hidden p-3 bg-[#080E1A]"
          >
            <div
              id="stage-scaler"
              style={{ transform: `scale(${slideScale})`, transformOrigin: 'center center' }}
            >
              <ActiveLessonSlides
                lessonId={activeLessonId}
                slideIndex={shownSlideIndex}
                schoolName={room?.schoolName || schoolName}
                groupingMode={profile.mode}
                textOverrides={{}}
                onRevealAnswer={() => SoundFX.playReveal()}
                onOpenWorksheet={() => setStudentTab('worksheet')}
                onCelebrate={onCelebrate}
              />
            </div>
          </div>
        </div>
      )}

      {/* Visual Reference Card Drawer for Student Support */}
      {showRefDrawer && (
        <div
          className="fixed inset-0 z-70 bg-slate-950/75 flex justify-end"
          onClick={() => setShowRefDrawer(false)}
        >
          <aside
            className="w-[380px] max-w-[92vw] h-full bg-white text-slate-900 p-5 overflow-y-auto space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-950">
                  Visual Reference Card #{refCard.id}
                </h3>
                <p className="text-xs text-slate-600">{refCard.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowRefDrawer(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <OfflineCardArt artId={refCard.artId} className="w-full h-40" />
            <ul className="space-y-2 text-sm text-slate-800 list-disc pl-4 leading-relaxed">
              {refCard.bullets.map((b) => (
                <li key={b.label}>
                  <strong>{b.label}:</strong> {b.text}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}

      {/* TABLETS FLAT! Full-Screen Attention Freeze Overlay */}
      {room?.screenFrozen && (
        <div className="fixed inset-0 z-90 bg-[#080E1A]/95 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center">
          <div className="max-w-md space-y-5">
            <div className="w-20 h-20 rounded-2xl bg-amber-400/15 border-2 border-amber-400 text-amber-300 flex items-center justify-center mx-auto">
              <PauseCircle className="w-11 h-11" />
            </div>
            <h2 className="font-display text-4xl font-bold text-white tracking-tight">
              Eyes Up · Tablets Flat!
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              Place your tablet flat on the desk and look at the front board. Your work is safely
              saved.
            </p>
            {isLocalTeacherPreview && (
              <button
                type="button"
                onClick={onExitToTeacher}
                className="mt-4 px-4 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                Teacher Preview: Return to Board
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
