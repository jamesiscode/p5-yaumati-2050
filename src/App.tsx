import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Printer,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ClassroomRandomiserModal,
  DEFAULT_RANDOMISER_CONFIG,
  RandomiserConfig,
} from './shell/ClassroomRandomiserModal';
import { ClassroomUtilityBar } from './shell/ClassroomUtilityBar';
import { ConfettiLayer } from './shell/ConfettiLayer';
import type { ClassroomBackupJson } from './shell/exportDeck';
import {
  auth,
  signInTeacherWithGoogle,
  signOutFirebase,
  testFirestoreConnection,
} from './shell/firebase';
import { InteractiveWorksheetView } from './shell/InteractiveWorksheetView';
import {
  createOrResumeRoom,
  normalizeRoomCode,
  purgeRoomStudentData,
  readLocalRoom,
  subscribeToSubmissions,
  updateRoomState,
} from './shell/LiveClassroomService';
import { SlideNavigatorModal } from './shell/SlideNavigatorModal';
import { SoundFX } from './shell/soundFx';
import { StageShell } from './shell/StageShell';
import { StudentView } from './shell/StudentView';
import { TeacherDrawer } from './shell/TeacherDrawer';
import { TeacherMonitorView } from './shell/TeacherMonitorView';
import {
  AppWorkspaceView,
  ClassCode,
  ClassPointsMap,
  ClassroomRoomState,
  ConfettiPiece,
  GroupingMode,
  LESSON_IDS,
  LessonId,
  StudentMode,
  StudentSubmissionRecord,
  WorksheetId,
  WorksheetTrack,
} from './shell/types';
import {
  ACTIVE_TEACHER_NOTES,
  ACTIVE_UNIT_CONFIG,
  ActiveLessonSlides,
  AnswerValue,
  OfflineCardArt,
  WorksheetAnswers,
} from './lessons/activeLesson';

const STORAGE_POINTS_KEY = 'classpulse_yaumati_points_v1';
const STORAGE_OVERRIDES_KEY = 'classpulse_yaumati_text_v1';
const STORAGE_SCHOOL_KEY = 'classpulse_yaumati_school_v1';
const STORAGE_WORKSHEETS_KEY = 'classpulse_yaumati_worksheets_v1';
const STORAGE_ACTIVE_ROOM_KEY = 'classpulse_yaumati_active_room_v1';
const STORAGE_DELETED_KEY = 'classpulse_yaumati_deleted_v1';
const STORAGE_PIN_KEY = 'classpulse_yaumati_pin_v1';
const STORAGE_RANDOMISER_KEY = 'classpulse_yaumati_randomiser_v1';

const BAKED_CONFIG =
  typeof window !== 'undefined' ? window.__CLASSPULSE_BAKED_CONFIG__ : undefined;

const DEFAULT_POINTS: ClassPointsMap = { '5A': 0, '5B': 0, '5C': 0, '5D': 0, '5E': 0 };

function loadStoredPoints(): ClassPointsMap {
  if (BAKED_CONFIG?.classPoints) return { ...DEFAULT_POINTS, ...BAKED_CONFIG.classPoints };
  try {
    const raw = localStorage.getItem(STORAGE_POINTS_KEY);
    if (!raw) return { ...DEFAULT_POINTS };
    const parsed = JSON.parse(raw) as Partial<ClassPointsMap>;
    return {
      '5A': typeof parsed['5A'] === 'number' ? Math.max(0, parsed['5A']) : 0,
      '5B': typeof parsed['5B'] === 'number' ? Math.max(0, parsed['5B']) : 0,
      '5C': typeof parsed['5C'] === 'number' ? Math.max(0, parsed['5C']) : 0,
      '5D': typeof parsed['5D'] === 'number' ? Math.max(0, parsed['5D']) : 0,
      '5E': typeof parsed['5E'] === 'number' ? Math.max(0, parsed['5E']) : 0,
    };
  } catch {
    return { ...DEFAULT_POINTS };
  }
}

function loadStoredOverrides(): Record<string, string> {
  if (BAKED_CONFIG?.textOverrides) return { ...BAKED_CONFIG.textOverrides };
  try {
    const raw = localStorage.getItem(STORAGE_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, string> = {};
    Object.entries(parsed).forEach(([k, v]) => {
      if (typeof v === 'string') clean[k] = v;
    });
    return clean;
  } catch {
    return {};
  }
}

function loadStoredSchool(): string {
  if (BAKED_CONFIG?.schoolName) return BAKED_CONFIG.schoolName;
  try {
    const v = localStorage.getItem(STORAGE_SCHOOL_KEY);
    return v && v.trim() ? v.trim() : ACTIVE_UNIT_CONFIG.defaultSchoolName;
  } catch {
    return ACTIVE_UNIT_CONFIG.defaultSchoolName;
  }
}

function hydrateDeletedMap(raw?: Partial<Record<LessonId, number[]>>): Record<LessonId, Set<number>> {
  const out: Record<LessonId, Set<number>> = {
    l1: new Set(),
    l2: new Set(),
    l3: new Set(),
    l4: new Set(),
    l5: new Set(),
  };
  if (!raw) return out;
  LESSON_IDS.forEach((lid) => {
    const arr = raw[lid];
    const maxLen = ACTIVE_TEACHER_NOTES[lid].length;
    if (Array.isArray(arr)) {
      arr.forEach((n) => {
        if (typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < maxLen) {
          out[lid].add(n);
        }
      });
    }
  });
  return out;
}

function loadStoredDeleted(): Record<LessonId, Set<number>> {
  if (BAKED_CONFIG?.deletedByLesson) return hydrateDeletedMap(BAKED_CONFIG.deletedByLesson);
  try {
    const raw = localStorage.getItem(STORAGE_DELETED_KEY);
    if (!raw) return hydrateDeletedMap();
    return hydrateDeletedMap(JSON.parse(raw) as Partial<Record<LessonId, number[]>>);
  } catch {
    return hydrateDeletedMap();
  }
}

function loadStoredTeacherPin(): string {
  try {
    const v = localStorage.getItem(STORAGE_PIN_KEY);
    return v && v.trim().length >= 4 ? v.trim().slice(0, 8) : '2050';
  } catch {
    return '2050';
  }
}

function loadStoredRandomiser(): RandomiserConfig {
  if (BAKED_CONFIG?.randomiserConfig) {
    return {
      ...DEFAULT_RANDOMISER_CONFIG,
      ...BAKED_CONFIG.randomiserConfig,
      rosters: {
        ...DEFAULT_RANDOMISER_CONFIG.rosters,
        ...(BAKED_CONFIG.randomiserConfig.rosters || {}),
      },
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_RANDOMISER_KEY);
    if (!raw) return DEFAULT_RANDOMISER_CONFIG;
    const parsed = JSON.parse(raw) as Partial<RandomiserConfig>;
    return {
      studentCount:
        typeof parsed.studentCount === 'number'
          ? Math.max(1, Math.min(45, Math.round(parsed.studentCount)))
          : DEFAULT_RANDOMISER_CONFIG.studentCount,
      groupCount:
        typeof parsed.groupCount === 'number'
          ? Math.max(2, Math.min(20, Math.round(parsed.groupCount)))
          : DEFAULT_RANDOMISER_CONFIG.groupCount,
      pairCount:
        typeof parsed.pairCount === 'number'
          ? Math.max(2, Math.min(20, Math.round(parsed.pairCount)))
          : DEFAULT_RANDOMISER_CONFIG.pairCount,
      rosters: {
        ...DEFAULT_RANDOMISER_CONFIG.rosters,
        ...(parsed.rosters || {}),
      },
    };
  } catch {
    return DEFAULT_RANDOMISER_CONFIG;
  }
}

type WorksheetStoreMap = Record<WorksheetId, WorksheetAnswers>;

const EMPTY_WORKSHEETS: WorksheetStoreMap = {
  ws1: {},
  ws2: {},
  ws3: {},
  ws4: {},
  ws5: {},
};

function loadStoredWorksheets(): WorksheetStoreMap {
  try {
    const raw = localStorage.getItem(STORAGE_WORKSHEETS_KEY);
    if (!raw) return { ...EMPTY_WORKSHEETS };
    const parsed = JSON.parse(raw) as Partial<WorksheetStoreMap>;
    return {
      ws1: parsed.ws1 && typeof parsed.ws1 === 'object' ? parsed.ws1 : {},
      ws2: parsed.ws2 && typeof parsed.ws2 === 'object' ? parsed.ws2 : {},
      ws3: parsed.ws3 && typeof parsed.ws3 === 'object' ? parsed.ws3 : {},
      ws4: parsed.ws4 && typeof parsed.ws4 === 'object' ? parsed.ws4 : {},
      ws5: parsed.ws5 && typeof parsed.ws5 === 'object' ? parsed.ws5 : {},
    };
  } catch {
    return { ...EMPTY_WORKSHEETS };
  }
}

function detectInitialStudentMode(): { isStudent: boolean; roomFromUrl: string } {
  if (typeof window === 'undefined') return { isStudent: false, roomFromUrl: '' };
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  const roomParam = normalizeRoomCode(params.get('room') || '');
  return {
    isStudent: mode === 'student',
    roomFromUrl: roomParam,
  };
}

function loadInitialRoomCode(): string {
  try {
    const saved = localStorage.getItem(STORAGE_ACTIVE_ROOM_KEY);
    return saved && saved.length >= 4 ? normalizeRoomCode(saved) : '2050';
  } catch {
    return '2050';
  }
}

export default function App() {
  const initialUrl = useMemo(() => detectInitialStudentMode(), []);
  const [isStudentAppMode, setIsStudentAppMode] = useState<boolean>(initialUrl.isStudent);
  const [workspaceView, setWorkspaceView] = useState<AppWorkspaceView>('slides');
  const [activeLessonId, setActiveLessonId] = useState<LessonId>('l1');
  const [activeWorksheetId, setActiveWorksheetId] = useState<WorksheetId>('ws1');
  const [worksheetTrack, setWorksheetTrack] = useState<WorksheetTrack>('guided');
  const [worksheetStudentMode, setWorksheetStudentMode] = useState<StudentMode>('pair');
  const [worksheetMemberNames, setWorksheetMemberNames] = useState<string>('');
  const [worksheetAnswers, setWorksheetAnswers] = useState<WorksheetStoreMap>(loadStoredWorksheets);
  const [slideIndexByLesson, setSlideIndexByLesson] = useState<Record<LessonId, number>>({
    l1: 0,
    l2: 0,
    l3: 0,
    l4: 0,
    l5: 0,
  });
  const [deletedByLesson, setDeletedByLesson] =
    useState<Record<LessonId, Set<number>>>(loadStoredDeleted);

  const [schoolName, setSchoolName] = useState<string>(loadStoredSchool);
  const [textOverrides, setTextOverrides] = useState<Record<string, string>>(loadStoredOverrides);
  const [classPoints, setClassPoints] = useState<ClassPointsMap>(loadStoredPoints);
  const [teacherPin, setTeacherPin] = useState<string>(loadStoredTeacherPin);
  const [randomiserConfig, setRandomiserConfig] =
    useState<RandomiserConfig>(loadStoredRandomiser);
  const [activeClass, setActiveClass] = useState<ClassCode>('5A');
  const [groupingMode, setGroupingMode] = useState<GroupingMode>('all');

  const [timerPreset, setTimerPreset] = useState<number>(300);
  const [timerSeconds, setTimerSeconds] = useState<number>(300);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [isNavigatorOpen, setIsNavigatorOpen] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isRandomiserOpen, setIsRandomiserOpen] = useState<boolean>(false);
  const [isStageFullscreen, setIsStageFullscreen] = useState<boolean>(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Firebase Auth & Connectivity
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [fbConnected, setFbConnected] = useState<boolean | null>(null);

  // Live Classroom Room & Student Submissions
  const [roomState, setRoomState] = useState<ClassroomRoomState>(() => {
    const code = loadInitialRoomCode();
    const existing = readLocalRoom(code);
    if (existing) return existing;
    return {
      roomId: code,
      ownerId: 'local_teacher',
      schoolName: loadStoredSchool(),
      unitId: ACTIVE_UNIT_CONFIG.unitId,
      activeLessonId: 'l1',
      activeSlideIndex: 0,
      activeClass: '5A',
      groupingMode: 'all',
      screenFrozen: false,
      followTeacherSlide: true,
      unlockedWorksheets: ['ws1', 'ws2', 'ws3', 'ws4', 'ws5'],
      unlockedSections: ['spark', 'discover', 'wordbank', 'challenge', 'bonus'],
      bonusGate: 'auto',
      spotlightSubmissionId: '',
      classPoints: loadStoredPoints(),
      status: 'active',
    };
  });
  const [liveSubmissions, setLiveSubmissions] = useState<StudentSubmissionRecord[]>([]);

  useEffect(() => {
    testFirestoreConnection().then(setFbConnected);
    const unsub = onAuthStateChanged(auth, (u) => setFbUser(u));
    return unsub;
  }, []);

  // Initialize / publish teacher room & listen for live student submissions
  useEffect(() => {
    if (isStudentAppMode) return;
    try {
      localStorage.setItem(STORAGE_ACTIVE_ROOM_KEY, roomState.roomId);
    } catch {
      // ignore
    }
    createOrResumeRoom({
      ...roomState,
      ownerId: fbUser?.uid || roomState.ownerId,
    }).catch(() => {});

    const unsub = subscribeToSubmissions(roomState.roomId, setLiveSubmissions);
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomState.roomId, fbUser?.uid, isStudentAppMode]);

  useEffect(() => {
    SoundFX.enabled = sfxEnabled;
  }, [sfxEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_POINTS_KEY, JSON.stringify(classPoints));
    } catch {
      // ignore
    }
  }, [classPoints]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCHOOL_KEY, schoolName);
    } catch {
      // ignore
    }
  }, [schoolName]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_OVERRIDES_KEY, JSON.stringify(textOverrides));
    } catch {
      // ignore
    }
  }, [textOverrides]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WORKSHEETS_KEY, JSON.stringify(worksheetAnswers));
    } catch {
      // ignore storage quota errors on large canvases
    }
  }, [worksheetAnswers]);

  useEffect(() => {
    try {
      const serialized: Record<LessonId, number[]> = {
        l1: Array.from(deletedByLesson.l1),
        l2: Array.from(deletedByLesson.l2),
        l3: Array.from(deletedByLesson.l3),
        l4: Array.from(deletedByLesson.l4),
        l5: Array.from(deletedByLesson.l5),
      };
      localStorage.setItem(STORAGE_DELETED_KEY, JSON.stringify(serialized));
    } catch {
      // ignore
    }
  }, [deletedByLesson]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PIN_KEY, teacherPin);
    } catch {
      // ignore
    }
  }, [teacherPin]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RANDOMISER_KEY, JSON.stringify(randomiserConfig));
    } catch {
      // ignore
    }
  }, [randomiserConfig]);

  const handleWorksheetAnswerChange = useCallback(
    (fieldId: string, value: AnswerValue) => {
      setWorksheetAnswers((prev) => ({
        ...prev,
        [activeWorksheetId]: {
          ...prev[activeWorksheetId],
          [fieldId]: value,
        },
      }));
    },
    [activeWorksheetId],
  );

  const handleWorksheetBatchReplace = useCallback(
    (next: WorksheetAnswers) => {
      setWorksheetAnswers((prev) => ({
        ...prev,
        [activeWorksheetId]: next,
      }));
    },
    [activeWorksheetId],
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const handleUpdateRoom = useCallback(
    (patch: Partial<ClassroomRoomState>) => {
      setRoomState((prev) => {
        const next = { ...prev, ...patch };
        updateRoomState(prev, patch).catch(() => {});
        return next;
      });
    },
    [],
  );

  // Sync teacher lesson/slide/class/mode/points changes into the live room for connected student tablets
  useEffect(() => {
    if (isStudentAppMode) return;
    const slideIdx = slideIndexByLesson[activeLessonId];
    handleUpdateRoom({
      activeLessonId,
      activeSlideIndex: slideIdx,
      activeClass,
      groupingMode,
      classPoints,
    });
  }, [activeLessonId, slideIndexByLesson, activeClass, groupingMode, classPoints, isStudentAppMode, handleUpdateRoom]);

  // Countdown Timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (timerRunning && timerSeconds === 0) {
      setTimerRunning(false);
      SoundFX.playTimerDone();
      showToast('Time is up! Eyes up and tablets flat.');
    }
  }, [timerRunning, timerSeconds, showToast]);

  const activeLesson = useMemo(
    () =>
      ACTIVE_UNIT_CONFIG.lessons.find((l) => l.id === activeLessonId) ||
      ACTIVE_UNIT_CONFIG.lessons[0],
    [activeLessonId],
  );
  const lessonNotes = ACTIVE_TEACHER_NOTES[activeLessonId];
  const currentSlide = slideIndexByLesson[activeLessonId];
  const deletedSlides = deletedByLesson[activeLessonId];

  const activeSlideList = useMemo(
    () =>
      Array.from({ length: lessonNotes.length }, (_, i) => i).filter(
        (i) => !deletedSlides.has(i),
      ),
    [lessonNotes.length, deletedSlides],
  );

  const activePosIdx = Math.max(0, activeSlideList.indexOf(currentSlide));
  const hasPrev = activePosIdx > 0;
  const hasNext = activePosIdx < activeSlideList.length - 1;

  const setCurrentSlide = useCallback(
    (idx: number) => {
      setSlideIndexByLesson((prev) => ({ ...prev, [activeLessonId]: idx }));
    },
    [activeLessonId],
  );

  const goPrev = useCallback(() => {
    if (!hasPrev) return;
    SoundFX.playClick();
    setCurrentSlide(activeSlideList[activePosIdx - 1]);
  }, [hasPrev, activeSlideList, activePosIdx, setCurrentSlide]);

  const goNext = useCallback(() => {
    if (!hasNext) return;
    SoundFX.playClick();
    setCurrentSlide(activeSlideList[activePosIdx + 1]);
  }, [hasNext, activeSlideList, activePosIdx, setCurrentSlide]);

  const triggerCelebrate = useCallback(() => {
    SoundFX.playStarAward();
    const palette = ['#38BDF8', '#34D399', '#FBBF24', '#818CF8', '#FB7185'];
    const batch: ConfettiPiece[] = Array.from({ length: 42 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      color: palette[i % palette.length],
      delay: Math.random() * 0.35,
      duration: 1.6 + Math.random() * 1.1,
      size: 7 + Math.round(Math.random() * 6),
    }));
    setConfetti(batch);
    window.setTimeout(() => setConfetti([]), 2900);
  }, []);

  // Sync native Fullscreen API & browser F11 into stage fullscreen state
  useEffect(() => {
    const syncNativeFs = () => {
      const fsDoc = document as Document & { webkitFullscreenElement?: Element | null };
      const hasNative = Boolean(fsDoc.fullscreenElement || fsDoc.webkitFullscreenElement);
      const isF11 =
        Math.abs(window.innerHeight - window.screen.height) <= 4 &&
        Math.abs(window.innerWidth - window.screen.width) <= 4;
      if (hasNative || isF11) {
        setIsStageFullscreen(true);
      }
    };
    const onFsChange = () => {
      const fsDoc = document as Document & { webkitFullscreenElement?: Element | null };
      const hasNative = Boolean(fsDoc.fullscreenElement || fsDoc.webkitFullscreenElement);
      setIsStageFullscreen(hasNative);
    };
    syncNativeFs();
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const toggleStageFullscreen = useCallback(() => {
    const fsDoc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const rootEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    const nextFs = !isStageFullscreen;
    setIsStageFullscreen(nextFs);
    if (nextFs) {
      if (rootEl.requestFullscreen) {
        rootEl.requestFullscreen().catch(() => {});
      } else if (rootEl.webkitRequestFullscreen) {
        rootEl.webkitRequestFullscreen();
      }
    } else {
      if (fsDoc.fullscreenElement && fsDoc.exitFullscreen) {
        fsDoc.exitFullscreen().catch(() => {});
      } else if (fsDoc.webkitFullscreenElement && fsDoc.webkitExitFullscreen) {
        fsDoc.webkitExitFullscreen();
      }
    }
  }, [isStageFullscreen]);

  // Global keyboard shortcuts (arrows, clicker PageUp/PageDown, M, N, R, F)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (workspaceView === 'slides') {
        if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
          e.preventDefault();
          goNext();
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          goPrev();
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          setIsNavigatorOpen((o) => !o);
        }
      }
      if ((workspaceView === 'slides' || workspaceView === 'worksheets') && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        toggleStageFullscreen();
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setIsDrawerOpen((o) => !o);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        setIsRandomiserOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setIsNavigatorOpen(false);
        setIsDrawerOpen(false);
        setIsRandomiserOpen(false);
        setIsStageFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [workspaceView, goNext, goPrev, toggleStageFullscreen]);

  const handleSkipSlide = () => {
    if (activeSlideList.length <= 1) {
      showToast('At least one slide must stay active in this lesson.');
      return;
    }
    const nextDeleted = new Set(deletedSlides);
    nextDeleted.add(currentSlide);
    setDeletedByLesson((prev) => ({ ...prev, [activeLessonId]: nextDeleted }));
    const remaining = activeSlideList.filter((i) => i !== currentSlide);
    setCurrentSlide(remaining[Math.min(activePosIdx, remaining.length - 1)]);
    showToast(`Skipped Slide ${currentSlide + 1}. Restore anytime in Navigator (M).`);
  };

  const handleRestoreSlide = (idx: number) => {
    const nextDeleted = new Set(deletedSlides);
    nextDeleted.delete(idx);
    setDeletedByLesson((prev) => ({ ...prev, [activeLessonId]: nextDeleted }));
  };

  const handleRestoreAll = () => {
    setDeletedByLesson((prev) => ({ ...prev, [activeLessonId]: new Set() }));
    showToast('Restored all skipped slides for this lesson.');
  };

  const handleTeacherSignIn = async () => {
    try {
      const res = await signInTeacherWithGoogle();
      if (!res.authorized) {
        showToast(res.error || 'Only verified @ymtcps.edu.hk teacher accounts can sign in.');
      } else if (res.user) {
        SoundFX.playSuccess();
        showToast(`Signed in as ${res.user.email} — School Cloud Sync active!`);
      }
    } catch {
      showToast('Sign-in popup closed.');
    }
  };

  const handleImportBackup = (backup: ClassroomBackupJson) => {
    setSchoolName(backup.schoolName);
    setTextOverrides(backup.textOverrides);
    setClassPoints(backup.classPoints);
    if (backup.teacherPin) setTeacherPin(backup.teacherPin);
    if (backup.randomiserConfig) setRandomiserConfig(backup.randomiserConfig);

    const nextDeleted = hydrateDeletedMap(backup.deletedByLesson);
    setDeletedByLesson(nextDeleted);

    // Jump to an active slide if the current slide is skipped in the imported backup
    const curDeleted = nextDeleted[activeLessonId];
    if (curDeleted.has(currentSlide)) {
      const total = ACTIVE_TEACHER_NOTES[activeLessonId].length;
      const firstActive = Array.from({ length: total }, (_, i) => i).find(
        (i) => !curDeleted.has(i),
      );
      if (firstActive !== undefined) {
        setSlideIndexByLesson((prev) => ({ ...prev, [activeLessonId]: firstActive }));
      }
    }

    handleUpdateRoom({ schoolName: backup.schoolName, classPoints: backup.classPoints });
    showToast('Restored all customizations from JSON backup!');
  };

  const handlePurgeRoomData = async () => {
    const count = await purgeRoomStudentData(roomState);
    setLiveSubmissions([]);
    setRoomState((prev) => ({
      ...prev,
      spotlightSubmissionId: '',
      screenFrozen: false,
      status: 'archived',
    }));
    SoundFX.playSuccess();
    showToast(
      `Session ended: erased ${count} student record${count === 1 ? '' : 's'} from cloud & local storage.`,
    );
  };

  const currentNote = lessonNotes[currentSlide] || lessonNotes[0];

  const raisedHandCount = liveSubmissions.filter((s) => s.needHelp).length;

  // Dedicated Student Tablet View (via ?mode=student&room=XXXX or Teacher Preview toggle)
  if (isStudentAppMode) {
    return (
      <>
        <ConfettiLayer pieces={confetti} />
        <StudentView
          initialRoomCode={initialUrl.roomFromUrl || roomState.roomId}
          defaultClass={activeClass}
          schoolName={schoolName}
          isLocalTeacherPreview={!initialUrl.isStudent}
          onExitToTeacher={() => setIsStudentAppMode(false)}
          onCelebrate={triggerCelebrate}
          onNotify={showToast}
        />
        {toast && (
          <div
            role="status"
            className="no-print fixed top-16 left-1/2 -translate-x-1/2 z-80 px-4 py-2 rounded-xl bg-slate-900 border border-sky-400/60 text-sm font-medium text-white shadow-xl flex items-center gap-2 anim-pop"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

  const hideChromeForFullscreen =
    isStageFullscreen && (workspaceView === 'slides' || workspaceView === 'worksheets');

  return (
    <div className="app-shell-root min-h-screen h-screen flex flex-col bg-[#080E1A] text-slate-100 overflow-hidden">
      <ConfettiLayer pieces={confetti} />

      {/* Strict 3-Zone Top Bar (Hidden in edge-to-edge smartboard fullscreen) */}
      {!hideChromeForFullscreen && (
        <header className="no-print h-14 px-6 bg-[#0B1220] border-b border-slate-800 flex items-center justify-between gap-8 shrink-0">
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            Yaumati 2050
          </span>

          <nav className="flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'slides', label: 'Slides' },
                { id: 'worksheets', label: 'Worksheets' },
                { id: 'monitor', label: 'Live Monitor' },
                { id: 'resources', label: 'Offline Pack' },
              ] as { id: AppWorkspaceView; label: string }[]
            ).map((item) => {
              const active = workspaceView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    SoundFX.playClick();
                    setWorkspaceView(item.id);
                  }}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 flex items-center gap-1.5 ${
                    active
                      ? 'text-white border-sky-400'
                      : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'monitor' && raisedHandCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white font-mono text-[10px] font-bold leading-none">
                      {raisedHandCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              SoundFX.playClick();
              setIsDrawerOpen((o) => !o);
            }}
            className="px-4 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Teacher Guide</span>
          </button>
        </header>
      )}

      {/* Classroom Utility Strip (Hidden in edge-to-edge smartboard fullscreen) */}
      {!hideChromeForFullscreen && (
        <ClassroomUtilityBar
          classPoints={classPoints}
          activeClass={activeClass}
          groupingMode={groupingMode}
          timerSeconds={timerSeconds}
          timerRunning={timerRunning}
          onSelectClass={(cls) => {
            SoundFX.playClick();
            setActiveClass(cls);
          }}
          onChangePoints={(cls, delta) => {
            if (delta > 0) SoundFX.playSuccess();
            else SoundFX.playClick();
            setClassPoints((prev) => ({ ...prev, [cls]: Math.max(0, prev[cls] + delta) }));
          }}
          onChangeMode={(mode) => {
            SoundFX.playClick();
            setGroupingMode(mode);
          }}
          onSetTimerPreset={(sec) => {
            SoundFX.playClick();
            setTimerRunning(false);
            setTimerPreset(sec);
            setTimerSeconds(sec);
          }}
          onToggleTimer={() => {
            SoundFX.playClick();
            setTimerRunning((r) => !r);
          }}
          onResetTimer={() => {
            SoundFX.playClick();
            setTimerRunning(false);
            setTimerSeconds(timerPreset);
          }}
          onAdjustTimer={(delta) => {
            SoundFX.playClick();
            setTimerSeconds((s) => Math.max(0, s + delta));
          }}
          onOpenRandomiser={() => {
            SoundFX.playClick();
            setIsRandomiserOpen(true);
          }}
        />
      )}

      {/* Main Workspace Router */}
      {workspaceView === 'slides' && (
        <StageShell
          schoolName={schoolName}
          lessons={ACTIVE_UNIT_CONFIG.lessons}
          activeLessonId={activeLessonId}
          activeSlideIndex={currentSlide}
          activePosition={activePosIdx + 1}
          activeTotal={activeSlideList.length}
          hasPrev={hasPrev}
          hasNext={hasNext}
          sfxEnabled={sfxEnabled}
          isDrawerOpen={isDrawerOpen}
          isFullscreen={isStageFullscreen}
          timerSeconds={timerSeconds}
          timerRunning={timerRunning}
          activeClass={activeClass}
          activeClassPoints={classPoints[activeClass]}
          onSelectLesson={(id) => {
            SoundFX.playClick();
            setActiveLessonId(id);
          }}
          onPrevSlide={goPrev}
          onNextSlide={goNext}
          onOpenNavigator={() => setIsNavigatorOpen(true)}
          onToggleDrawer={() => setIsDrawerOpen((o) => !o)}
          onToggleSfx={() => setSfxEnabled((s) => !s)}
          onToggleFullscreen={toggleStageFullscreen}
          onToggleTimer={() => {
            SoundFX.playClick();
            setTimerRunning((r) => !r);
          }}
          onAddClassPoint={() => {
            SoundFX.playSuccess();
            setClassPoints((prev) => ({ ...prev, [activeClass]: prev[activeClass] + 1 }));
            showToast(`+1 Point to ${activeClass}!`);
          }}
          onOpenRandomiser={() => {
            SoundFX.playClick();
            setIsRandomiserOpen(true);
          }}
          onCelebrate={triggerCelebrate}
        >
          <ActiveLessonSlides
            lessonId={activeLessonId}
            slideIndex={currentSlide}
            schoolName={schoolName}
            groupingMode={groupingMode}
            textOverrides={textOverrides}
            onRevealAnswer={() => SoundFX.playReveal()}
            onOpenWorksheet={() => {
              setActiveWorksheetId(activeLesson.worksheetId);
              setWorkspaceView('worksheets');
            }}
            onCelebrate={triggerCelebrate}
            onStartTimer={(sec, label) => {
              SoundFX.playClick();
              setTimerPreset(sec);
              setTimerSeconds(sec);
              setTimerRunning(true);
              showToast(`Started timer: ${label || `${Math.round(sec / 60)}m`}`);
            }}
          />
        </StageShell>
      )}

      {workspaceView === 'worksheets' && (
        <InteractiveWorksheetView
          worksheetId={activeWorksheetId}
          onSelectWorksheet={setActiveWorksheetId}
          schoolName={schoolName}
          activeClass={activeClass}
          studentMode={worksheetStudentMode}
          onChangeStudentMode={setWorksheetStudentMode}
          memberNames={worksheetMemberNames}
          onChangeMemberNames={setWorksheetMemberNames}
          track={worksheetTrack}
          onChangeTrack={setWorksheetTrack}
          answers={worksheetAnswers[activeWorksheetId]}
          onChangeAnswer={handleWorksheetAnswerChange}
          onBatchReplaceAnswers={handleWorksheetBatchReplace}
          isTeacherView={true}
          isFullscreen={isStageFullscreen}
          onToggleFullscreen={toggleStageFullscreen}
          timerSeconds={timerSeconds}
          onBonusCompleted={() => {
            setClassPoints((prev) => ({ ...prev, [activeClass]: prev[activeClass] + 1 }));
          }}
          onCelebrate={triggerCelebrate}
          onNotify={showToast}
        />
      )}

      {workspaceView === 'monitor' && (
        <TeacherMonitorView
          room={roomState}
          submissions={liveSubmissions}
          fbUser={fbUser}
          fbConnected={fbConnected}
          activeWorksheetId={activeWorksheetId}
          teacherPin={teacherPin}
          onChangeTeacherPin={setTeacherPin}
          onUpdateRoom={handleUpdateRoom}
          onResetRoomCode={(newCode) => {
            setRoomState((prev) => ({
              ...prev,
              roomId: newCode,
              spotlightSubmissionId: '',
              status: 'active',
            }));
            setLiveSubmissions([]);
            showToast(`Started new Live Classroom Room ${newCode}!`);
          }}
          onPurgeCloudData={handlePurgeRoomData}
          onAwardClassPoints={(cls, delta) => {
            setClassPoints((prev) => ({ ...prev, [cls]: Math.max(0, prev[cls] + delta) }));
          }}
          onSignInGoogle={handleTeacherSignIn}
          onSignOutGoogle={() => signOutFirebase()}
          onOpenStudentPreview={() => {
            SoundFX.playClick();
            setIsStudentAppMode(true);
          }}
          onCelebrate={triggerCelebrate}
          onNotify={showToast}
        />
      )}

      {workspaceView === 'resources' && (
        <main className="flex-1 overflow-y-auto p-6 bg-[#0B1220]">
          <div className="max-w-5xl mx-auto space-y-6 pb-10">
            <div className="no-print flex items-center justify-between gap-4 bg-[#111C30] border border-slate-800 rounded-xl px-5 py-3.5">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Laminated Offline Visual Cards &amp; EDB Assessment Rubric
                </h2>
                <p className="text-xs text-slate-400">
                  Keep 3 laminated sets at the teacher desk for zero-tablet pairs
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>Print Offline Pack &amp; Rubric</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {ACTIVE_UNIT_CONFIG.offlineCards.map((card) => (
                <article
                  key={card.id}
                  className="print-sheet rounded-xl bg-white text-slate-900 border-2 border-slate-900 overflow-hidden shadow-lg"
                >
                  <div className="px-4 py-2.5 bg-slate-900 text-white">
                    <h3 className="font-display text-sm font-bold">{card.title}</h3>
                    <p className="text-[11px] text-slate-300">{card.subtitle}</p>
                  </div>
                  <div className="p-4 space-y-3">
                    <OfflineCardArt artId={card.artId} className="w-full h-36" />
                    <ul className="space-y-1.5 text-xs text-slate-800 list-disc pl-4 leading-relaxed">
                      {card.bullets.map((b) => (
                        <li key={b.label}>
                          <strong>{b.label}:</strong> {b.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>

            {/* EDB Rubric Table */}
            <section className="print-sheet rounded-xl bg-white text-slate-900 border-2 border-slate-900 p-6 shadow-lg">
              <h3 className="font-display text-lg font-bold text-slate-950 mb-1">
                EDB Curriculum &amp; Values Assessment Checklist (Lessons 1–5)
              </h3>
              <p className="text-xs text-slate-600 mb-4">
                {schoolName} · {ACTIVE_UNIT_CONFIG.unitTitle}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="border border-slate-900 p-2.5 text-left w-[22%]">Assessment Domain</th>
                      <th className="border border-slate-900 p-2.5 text-left w-[26%]">Emerging (3 Stars)</th>
                      <th className="border border-slate-900 p-2.5 text-left w-[26%]">Developing (4 Stars)</th>
                      <th className="border border-slate-900 p-2.5 text-left w-[26%]">Proficient (5 Stars)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ACTIVE_UNIT_CONFIG.rubric.map((row) => (
                      <tr key={row.domain} className="align-top">
                        <td className="border border-slate-400 p-2.5">
                          <strong className="block text-slate-950">{row.domain}</strong>
                          <span className="text-[11px] text-slate-600">{row.sublabel}</span>
                        </td>
                        <td className="border border-slate-400 p-2.5 leading-relaxed">{row.stars3}</td>
                        <td className="border border-slate-400 p-2.5 leading-relaxed">{row.stars4}</td>
                        <td className="border border-slate-400 p-2.5 leading-relaxed">{row.stars5}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </main>
      )}

      {/* Full Teacher & EDB Guide Drawer (N Key) */}
      <TeacherDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        activeLesson={activeLesson}
        currentSlide={currentSlide}
        totalSlides={lessonNotes.length}
        currentNote={currentNote}
        deletedSlides={deletedSlides}
        deletedByLesson={deletedByLesson}
        schoolName={schoolName}
        onChangeSchoolName={(name) => {
          setSchoolName(name);
          handleUpdateRoom({ schoolName: name || ACTIVE_UNIT_CONFIG.defaultSchoolName });
        }}
        textOverrides={textOverrides}
        onChangeTextOverride={(key, val) => {
          setTextOverrides((prev) => ({ ...prev, [key]: val }));
        }}
        onResetSlideOverrides={(keys) => {
          setTextOverrides((prev) => {
            const next = { ...prev };
            keys.forEach((k) => delete next[k]);
            return next;
          });
          showToast('Reset slide text to defaults.');
        }}
        onResetAllOverrides={() => {
          setTextOverrides({});
          showToast('Reset all custom slide text.');
        }}
        room={roomState}
        submissions={liveSubmissions}
        classPoints={classPoints}
        teacherPin={teacherPin}
        randomiserConfig={randomiserConfig}
        onImportBackup={handleImportBackup}
        onUpdateRoom={handleUpdateRoom}
        onSelectLesson={(id) => {
          setActiveLessonId(id);
          setActiveWorksheetId(
            ACTIVE_UNIT_CONFIG.lessons.find((l) => l.id === id)?.worksheetId || 'ws1',
          );
        }}
        onOpenStudentPreview={() => {
          setIsDrawerOpen(false);
          setIsStudentAppMode(true);
        }}
        onSkipSlide={handleSkipSlide}
        onRestoreAllSlides={handleRestoreAll}
        onNotify={showToast}
      />

      {/* Slide Navigator Modal (M Key) */}
      <SlideNavigatorModal
        isOpen={isNavigatorOpen}
        lesson={activeLesson}
        notes={lessonNotes}
        currentSlide={currentSlide}
        schoolName={schoolName}
        deletedSlides={deletedSlides}
        onClose={() => setIsNavigatorOpen(false)}
        onSelectSlide={(idx) => {
          SoundFX.playClick();
          setCurrentSlide(idx);
        }}
        onRestoreSlide={handleRestoreSlide}
        onRestoreAll={handleRestoreAll}
      />

      {/* Dual Student & Group Randomiser Modal (R Key) */}
      <ClassroomRandomiserModal
        isOpen={isRandomiserOpen}
        activeClass={activeClass}
        submissions={liveSubmissions}
        config={randomiserConfig}
        onChangeConfig={setRandomiserConfig}
        onAwardPoint={(cls) => {
          setClassPoints((prev) => ({ ...prev, [cls]: prev[cls] + 1 }));
          showToast(`+1 Point awarded to ${cls}!`);
        }}
        onClose={() => setIsRandomiserOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="no-print fixed top-16 left-1/2 -translate-x-1/2 z-80 px-4 py-2 rounded-xl bg-slate-900 border border-sky-400/60 text-sm font-medium text-white shadow-xl flex items-center gap-2 anim-pop"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
