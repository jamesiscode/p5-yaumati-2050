import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ACTIVE_WORKSHEET_SAMPLE_ANSWERS,
  ACTIVE_WORKSHEETS,
  calculateWorksheetProgress,
  getDetectedWordBankMatches,
  WorksheetAnswers,
} from '../lessons/activeLesson';
import { auth, db, isAuthorizedTeacherUser } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreError';
import { generateDemoBlueprintDataUrl } from './SketchBlueprintPad';
import {
  ClassCode,
  ClassroomRoomState,
  StudentSubmissionRecord,
  WorksheetId,
} from './types';

const CHANNEL_NAME = 'classpulse_yaumati_live_v1';
const ROOM_STORAGE_PREFIX = 'classpulse_room_v1_';
const SUBS_STORAGE_PREFIX = 'classpulse_subs_v1_';

type LiveBroadcastMsg =
  | { type: 'room_update'; roomId: string; room: ClassroomRoomState }
  | { type: 'subs_update'; roomId: string; submissions: StudentSubmissionRecord[] };

function getBroadcastChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  try {
    return new BroadcastChannel(CHANNEL_NAME);
  } catch {
    return null;
  }
}

export function generateRoomCode(): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return String(n);
}

export function normalizeRoomCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16);
}

export function canUseTeacherCloudSync(): boolean {
  return isAuthorizedTeacherUser(auth.currentUser);
}

export function canUseStudentCloudSync(): boolean {
  return Boolean(auth.currentUser);
}

// --- Local Storage & Broadcast Helpers ---

export function readLocalRoom(roomId: string): ClassroomRoomState | null {
  try {
    const raw = localStorage.getItem(`${ROOM_STORAGE_PREFIX}${roomId}`);
    return raw ? (JSON.parse(raw) as ClassroomRoomState) : null;
  } catch {
    return null;
  }
}

function writeLocalRoom(room: ClassroomRoomState): void {
  try {
    localStorage.setItem(`${ROOM_STORAGE_PREFIX}${room.roomId}`, JSON.stringify(room));
  } catch {
    // ignore quota issues
  }
  const ch = getBroadcastChannel();
  if (ch) {
    ch.postMessage({ type: 'room_update', roomId: room.roomId, room } as LiveBroadcastMsg);
    ch.close();
  }
}

export function readLocalSubmissions(roomId: string): StudentSubmissionRecord[] {
  try {
    const raw = localStorage.getItem(`${SUBS_STORAGE_PREFIX}${roomId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StudentSubmissionRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalSubmissions(roomId: string, submissions: StudentSubmissionRecord[]): void {
  try {
    localStorage.setItem(`${SUBS_STORAGE_PREFIX}${roomId}`, JSON.stringify(submissions));
  } catch {
    // ignore quota issues
  }
  const ch = getBroadcastChannel();
  if (ch) {
    ch.postMessage({ type: 'subs_update', roomId, submissions } as LiveBroadcastMsg);
    ch.close();
  }
}

// --- Room CRUD & Subscription ---

export async function createOrResumeRoom(room: ClassroomRoomState): Promise<ClassroomRoomState> {
  const cleanRoom: ClassroomRoomState = {
    ...room,
    roomId: normalizeRoomCode(room.roomId) || '2050',
  };
  writeLocalRoom(cleanRoom);

  if (canUseTeacherCloudSync() && auth.currentUser) {
    const path = `rooms/${cleanRoom.roomId}`;
    const ref = doc(db, 'rooms', cleanRoom.roomId);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          roomId: cleanRoom.roomId,
          ownerId: auth.currentUser.uid,
          schoolName: cleanRoom.schoolName.slice(0, 120),
          unitId: cleanRoom.unitId.slice(0, 64),
          activeLessonId: cleanRoom.activeLessonId,
          activeSlideIndex: cleanRoom.activeSlideIndex,
          activeClass: cleanRoom.activeClass,
          groupingMode: cleanRoom.groupingMode,
          screenFrozen: cleanRoom.screenFrozen,
          followTeacherSlide: cleanRoom.followTeacherSlide,
          unlockedWorksheets: cleanRoom.unlockedWorksheets,
          unlockedSections: cleanRoom.unlockedSections,
          bonusGate: cleanRoom.bonusGate,
          spotlightSubmissionId: cleanRoom.spotlightSubmissionId,
          classPoints: cleanRoom.classPoints,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          schoolName: cleanRoom.schoolName.slice(0, 120),
          activeLessonId: cleanRoom.activeLessonId,
          activeSlideIndex: cleanRoom.activeSlideIndex,
          activeClass: cleanRoom.activeClass,
          groupingMode: cleanRoom.groupingMode,
          screenFrozen: cleanRoom.screenFrozen,
          followTeacherSlide: cleanRoom.followTeacherSlide,
          unlockedWorksheets: cleanRoom.unlockedWorksheets,
          unlockedSections: cleanRoom.unlockedSections,
          bonusGate: cleanRoom.bonusGate,
          spotlightSubmissionId: cleanRoom.spotlightSubmissionId,
          classPoints: cleanRoom.classPoints,
          status: 'active',
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  return cleanRoom;
}

export async function updateRoomState(
  room: ClassroomRoomState,
  patch: Partial<ClassroomRoomState>,
): Promise<ClassroomRoomState> {
  const next: ClassroomRoomState = { ...room, ...patch };
  writeLocalRoom(next);

  if (canUseTeacherCloudSync() && auth.currentUser) {
    const path = `rooms/${next.roomId}`;
    const ref = doc(db, 'rooms', next.roomId);
    const allowedPayload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    const mutableKeys: (keyof ClassroomRoomState)[] = [
      'schoolName',
      'activeLessonId',
      'activeSlideIndex',
      'activeClass',
      'groupingMode',
      'screenFrozen',
      'followTeacherSlide',
      'unlockedWorksheets',
      'unlockedSections',
      'bonusGate',
      'spotlightSubmissionId',
      'classPoints',
      'status',
    ];
    mutableKeys.forEach((k) => {
      if (k in patch && patch[k] !== undefined) {
        allowedPayload[k] = patch[k];
      }
    });

    try {
      await updateDoc(ref, allowedPayload);
    } catch (err) {
      const snap = await getDoc(ref).catch(() => null);
      if (snap && !snap.exists()) {
        await createOrResumeRoom(next);
      } else {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  }

  return next;
}

export function subscribeToRoom(
  roomId: string,
  onUpdate: (room: ClassroomRoomState) => void,
): () => void {
  const code = normalizeRoomCode(roomId);
  const localInitial = readLocalRoom(code);
  if (localInitial) onUpdate(localInitial);

  const ch = getBroadcastChannel();
  const onMsg = (ev: MessageEvent<LiveBroadcastMsg>) => {
    if (ev.data?.type === 'room_update' && ev.data.roomId === code) {
      onUpdate(ev.data.room);
    }
  };
  ch?.addEventListener('message', onMsg);

  const onStorage = (ev: StorageEvent) => {
    if (ev.key === `${ROOM_STORAGE_PREFIX}${code}` && ev.newValue) {
      try {
        onUpdate(JSON.parse(ev.newValue) as ClassroomRoomState);
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener('storage', onStorage);

  let unsubFirestore: (() => void) | null = null;
  if (canUseStudentCloudSync()) {
    const path = `rooms/${code}`;
    unsubFirestore = onSnapshot(
      doc(db, 'rooms', code),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        const merged: ClassroomRoomState = {
          roomId: d.roomId || code,
          ownerId: d.ownerId || '',
          schoolName: d.schoolName || 'Yaumati Catholic Primary School',
          unitId: d.unitId || 'yaumati-2050',
          activeLessonId: d.activeLessonId || 'l1',
          activeSlideIndex: typeof d.activeSlideIndex === 'number' ? d.activeSlideIndex : 0,
          activeClass: d.activeClass || '5A',
          groupingMode: d.groupingMode || 'all',
          screenFrozen: Boolean(d.screenFrozen),
          followTeacherSlide: Boolean(d.followTeacherSlide),
          unlockedWorksheets: Array.isArray(d.unlockedWorksheets) ? d.unlockedWorksheets : ['ws1'],
          unlockedSections: Array.isArray(d.unlockedSections)
            ? d.unlockedSections
            : ['spark', 'discover', 'wordbank', 'challenge', 'bonus'],
          bonusGate: d.bonusGate || 'auto',
          spotlightSubmissionId: d.spotlightSubmissionId || '',
          classPoints: d.classPoints || { '5A': 0, '5B': 0, '5C': 0, '5D': 0, '5E': 0 },
          status: d.status || 'active',
        };
        onUpdate(merged);
      },
      () => {
        // Room may be local-only or archived; fail gracefully without crashing student view
      },
    );
  }

  return () => {
    ch?.removeEventListener('message', onMsg);
    ch?.close();
    window.removeEventListener('storage', onStorage);
    unsubFirestore?.();
  };
}

// --- Student Submissions CRUD & Subscription ---

function sanitizeAnswersForCloud(answers: WorksheetAnswers): WorksheetAnswers {
  const entries = Object.entries(answers).slice(0, 40);
  const clean: WorksheetAnswers = {};
  for (const [k, v] of entries) {
    if (typeof v === 'string' && v.startsWith('data:image') && v.length > 250000) {
      clean[k] = v.slice(0, 250000);
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

export async function upsertStudentSubmission(
  roomId: string,
  record: StudentSubmissionRecord,
): Promise<void> {
  const code = normalizeRoomCode(roomId);
  const existing = readLocalSubmissions(code);
  const idx = existing.findIndex((s) => s.submissionId === record.submissionId);
  const nextList =
    idx >= 0
      ? existing.map((s) => (s.submissionId === record.submissionId ? record : s))
      : [...existing, record];
  writeLocalSubmissions(code, nextList);

  if (canUseStudentCloudSync() && auth.currentUser && !record.submissionId.startsWith('sim_')) {
    const path = `rooms/${code}/submissions/${record.submissionId}`;
    const ref = doc(db, 'rooms', code, 'submissions', record.submissionId);
    const cleanAnswers = sanitizeAnswersForCloud(record.answers);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          submissionId: record.submissionId,
          roomId: code,
          studentUid: auth.currentUser.uid,
          className: record.className,
          mode: record.mode,
          memberNames: (record.memberNames || 'Student').slice(0, 200),
          seatOrGroup: (record.seatOrGroup || 'Seat 1').slice(0, 32),
          worksheetId: record.worksheetId,
          track: record.track,
          activeSection: record.activeSection,
          progressPct: Math.min(100, Math.max(0, Math.round(record.progressPct))),
          wordBankCount: Math.min(30, Math.max(0, Math.round(record.wordBankCount))),
          needHelp: Boolean(record.needHelp),
          submitted: Boolean(record.submitted),
          bonusUnlocked: Boolean(record.bonusUnlocked),
          bonusCompleted: Boolean(record.bonusCompleted),
          starsAwarded: 0,
          teacherNudge: '',
          answers: cleanAnswers,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          className: record.className,
          mode: record.mode,
          memberNames: (record.memberNames || 'Student').slice(0, 200),
          seatOrGroup: (record.seatOrGroup || 'Seat 1').slice(0, 32),
          worksheetId: record.worksheetId,
          track: record.track,
          activeSection: record.activeSection,
          progressPct: Math.min(100, Math.max(0, Math.round(record.progressPct))),
          wordBankCount: Math.min(30, Math.max(0, Math.round(record.wordBankCount))),
          needHelp: Boolean(record.needHelp),
          submitted: Boolean(record.submitted),
          bonusUnlocked: Boolean(record.bonusUnlocked),
          bonusCompleted: Boolean(record.bonusCompleted),
          answers: cleanAnswers,
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Local sync already succeeded; cloud room may be offline or not yet started by teacher
    }
  }
}

export async function teacherUpdateSubmission(
  roomId: string,
  submissionId: string,
  patch: { starsAwarded?: number; teacherNudge?: string; bonusUnlocked?: boolean },
): Promise<void> {
  const code = normalizeRoomCode(roomId);
  const existing = readLocalSubmissions(code);
  const nextList = existing.map((s) =>
    s.submissionId === submissionId
      ? {
          ...s,
          ...(patch.starsAwarded !== undefined ? { starsAwarded: patch.starsAwarded } : {}),
          ...(patch.teacherNudge !== undefined ? { teacherNudge: patch.teacherNudge } : {}),
          ...(patch.bonusUnlocked !== undefined ? { bonusUnlocked: patch.bonusUnlocked } : {}),
          updatedAtMs: Date.now(),
        }
      : s,
  );
  writeLocalSubmissions(code, nextList);

  if (canUseTeacherCloudSync() && !submissionId.startsWith('sim_')) {
    const path = `rooms/${code}/submissions/${submissionId}`;
    const ref = doc(db, 'rooms', code, 'submissions', submissionId);
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.starsAwarded !== undefined) {
      payload.starsAwarded = Math.min(5, Math.max(0, Math.round(patch.starsAwarded)));
    }
    if (patch.teacherNudge !== undefined) {
      payload.teacherNudge = patch.teacherNudge.slice(0, 200);
    }
    if (patch.bonusUnlocked !== undefined) {
      payload.bonusUnlocked = Boolean(patch.bonusUnlocked);
    }
    try {
      await updateDoc(ref, payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }
}

/**
 * HK PDPO DPP2 Retention Control:
 * Archives the room and deletes ALL student submissions from Firestore and local storage.
 */
export async function purgeRoomStudentData(room: ClassroomRoomState): Promise<number> {
  const code = normalizeRoomCode(room.roomId);
  let deletedCount = readLocalSubmissions(code).length;

  writeLocalSubmissions(code, []);
  writeLocalRoom({
    ...room,
    spotlightSubmissionId: '',
    screenFrozen: false,
    status: 'archived',
  });

  if (canUseTeacherCloudSync()) {
    const subsPath = `rooms/${code}/submissions`;
    try {
      const snap = await getDocs(query(collection(db, 'rooms', code, 'submissions'), limit(100)));
      deletedCount = Math.max(deletedCount, snap.size);
      await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
      await updateDoc(doc(db, 'rooms', code), {
        status: 'archived',
        spotlightSubmissionId: '',
        screenFrozen: false,
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, subsPath);
    }
  }

  return deletedCount;
}

export async function clearSimulatedSubmissions(roomId: string): Promise<void> {
  const code = normalizeRoomCode(roomId);
  const existing = readLocalSubmissions(code);
  const filtered = existing.filter((s) => !s.submissionId.startsWith('sim_'));
  writeLocalSubmissions(code, filtered);
}

/**
 * HK PDPO-Compliant Student Subscription:
 * Listens ONLY to the student's OWN single submission document (never lists other students!).
 */
export function subscribeToSingleStudentSubmission(
  roomId: string,
  submissionId: string,
  onUpdate: (sub: StudentSubmissionRecord) => void,
): () => void {
  const code = normalizeRoomCode(roomId);

  const emitLocal = () => {
    const mine = readLocalSubmissions(code).find((s) => s.submissionId === submissionId);
    if (mine) onUpdate(mine);
  };
  emitLocal();

  const ch = getBroadcastChannel();
  const onMsg = (ev: MessageEvent<LiveBroadcastMsg>) => {
    if (ev.data?.type === 'subs_update' && ev.data.roomId === code) {
      const mine = ev.data.submissions.find((s) => s.submissionId === submissionId);
      if (mine) onUpdate(mine);
    }
  };
  ch?.addEventListener('message', onMsg);

  const onStorage = (ev: StorageEvent) => {
    if (ev.key === `${SUBS_STORAGE_PREFIX}${code}` && ev.newValue) {
      try {
        const list = JSON.parse(ev.newValue) as StudentSubmissionRecord[];
        const mine = list.find((s) => s.submissionId === submissionId);
        if (mine) onUpdate(mine);
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener('storage', onStorage);

  let unsubFirestore: (() => void) | null = null;
  if (canUseStudentCloudSync() && !submissionId.startsWith('sim_')) {
    unsubFirestore = onSnapshot(
      doc(db, 'rooms', code, 'submissions', submissionId),
      (snap) => {
        if (!snap.exists()) return;
        const v = snap.data();
        const updatedAtMs =
          v.updatedAt && typeof v.updatedAt.toMillis === 'function'
            ? v.updatedAt.toMillis()
            : Date.now();
        onUpdate({
          submissionId: v.submissionId || snap.id,
          roomId: v.roomId || code,
          studentUid: v.studentUid || '',
          className: v.className || '5A',
          mode: v.mode || 'pair',
          memberNames: v.memberNames || 'Student',
          seatOrGroup: v.seatOrGroup || 'Seat 1',
          worksheetId: v.worksheetId || 'ws1',
          track: v.track || 'guided',
          activeSection: v.activeSection || 'discover',
          progressPct: typeof v.progressPct === 'number' ? v.progressPct : 0,
          wordBankCount: typeof v.wordBankCount === 'number' ? v.wordBankCount : 0,
          needHelp: Boolean(v.needHelp),
          submitted: Boolean(v.submitted),
          bonusUnlocked: Boolean(v.bonusUnlocked),
          bonusCompleted: Boolean(v.bonusCompleted),
          starsAwarded: typeof v.starsAwarded === 'number' ? v.starsAwarded : 0,
          teacherNudge: v.teacherNudge || '',
          answers: v.answers || {},
          updatedAtMs,
        });
      },
      () => {
        // Ignore if doc hasn't been created in cloud yet
      },
    );
  }

  return () => {
    ch?.removeEventListener('message', onMsg);
    ch?.close();
    window.removeEventListener('storage', onStorage);
    unsubFirestore?.();
  };
}

/**
 * Authorized Teacher Subscription: Lists all student submissions in the teacher's room.
 */
export function subscribeToSubmissions(
  roomId: string,
  onUpdate: (subs: StudentSubmissionRecord[]) => void,
): () => void {
  const code = normalizeRoomCode(roomId);
  let localSubs = readLocalSubmissions(code);
  let cloudSubs: StudentSubmissionRecord[] = [];

  const emitMerged = () => {
    const byId = new Map<string, StudentSubmissionRecord>();
    localSubs.forEach((s) => byId.set(s.submissionId, s));
    cloudSubs.forEach((s) => byId.set(s.submissionId, s));
    const list = Array.from(byId.values()).sort((a, b) => {
      if (a.needHelp !== b.needHelp) return a.needHelp ? -1 : 1;
      return b.updatedAtMs - a.updatedAtMs;
    });
    onUpdate(list);
  };

  emitMerged();

  const ch = getBroadcastChannel();
  const onMsg = (ev: MessageEvent<LiveBroadcastMsg>) => {
    if (ev.data?.type === 'subs_update' && ev.data.roomId === code) {
      localSubs = ev.data.submissions;
      emitMerged();
    }
  };
  ch?.addEventListener('message', onMsg);

  const onStorage = (ev: StorageEvent) => {
    if (ev.key === `${SUBS_STORAGE_PREFIX}${code}` && ev.newValue) {
      try {
        localSubs = JSON.parse(ev.newValue) as StudentSubmissionRecord[];
        emitMerged();
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener('storage', onStorage);

  let unsubFirestore: (() => void) | null = null;
  if (canUseTeacherCloudSync()) {
    const path = `rooms/${code}/submissions`;
    const q = query(collection(db, 'rooms', code, 'submissions'), limit(60));
    unsubFirestore = onSnapshot(
      q,
      (snap) => {
        cloudSubs = snap.docs.map((d) => {
          const v = d.data();
          const updatedAtMs =
            v.updatedAt && typeof v.updatedAt.toMillis === 'function'
              ? v.updatedAt.toMillis()
              : Date.now();
          return {
            submissionId: v.submissionId || d.id,
            roomId: v.roomId || code,
            studentUid: v.studentUid || '',
            className: v.className || '5A',
            mode: v.mode || 'pair',
            memberNames: v.memberNames || 'Student',
            seatOrGroup: v.seatOrGroup || 'Seat 1',
            worksheetId: v.worksheetId || 'ws1',
            track: v.track || 'guided',
            activeSection: v.activeSection || 'discover',
            progressPct: typeof v.progressPct === 'number' ? v.progressPct : 0,
            wordBankCount: typeof v.wordBankCount === 'number' ? v.wordBankCount : 0,
            needHelp: Boolean(v.needHelp),
            submitted: Boolean(v.submitted),
            bonusUnlocked: Boolean(v.bonusUnlocked),
            bonusCompleted: Boolean(v.bonusCompleted),
            starsAwarded: typeof v.starsAwarded === 'number' ? v.starsAwarded : 0,
            teacherNudge: v.teacherNudge || '',
            answers: v.answers || {},
            updatedAtMs,
          };
        });
        emitMerged();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path),
    );
  }

  return () => {
    ch?.removeEventListener('message', onMsg);
    ch?.close();
    window.removeEventListener('storage', onStorage);
    unsubFirestore?.();
  };
}

// --- 4-Student Demo Simulator ---

export function injectSimulatedStudents(
  roomId: string,
  activeClass: ClassCode,
  worksheetId: WorksheetId,
): StudentSubmissionRecord[] {
  const code = normalizeRoomCode(roomId);
  const ws = ACTIVE_WORKSHEETS[worksheetId];
  const fullSample: WorksheetAnswers = {
    ...ACTIVE_WORKSHEET_SAMPLE_ANSWERS[worksheetId],
    ...(worksheetId === 'ws4' ? { ws4_blueprint_img: generateDemoBlueprintDataUrl() } : {}),
  };

  const entries = Object.entries(fullSample);
  const partialMid: WorksheetAnswers = Object.fromEntries(entries.slice(0, Math.ceil(entries.length * 0.6)));
  const partialEarly: WorksheetAnswers = Object.fromEntries(entries.slice(0, Math.ceil(entries.length * 0.35)));
  const nearlyDone: WorksheetAnswers = Object.fromEntries(entries.slice(0, Math.ceil(entries.length * 0.85)));

  const now = Date.now();
  const makeSub = (
    id: string,
    mode: 'solo' | 'pair' | 'group',
    names: string,
    seat: string,
    track: 'guided' | 'challenge',
    answers: WorksheetAnswers,
    opts: { needHelp?: boolean; submitted?: boolean; bonusCompleted?: boolean; starsAwarded?: number },
  ): StudentSubmissionRecord => {
    const progressPct = calculateWorksheetProgress(ws, answers, track);
    const wordBankCount = getDetectedWordBankMatches(ws, answers).size;
    return {
      submissionId: id,
      roomId: code,
      studentUid: id,
      className: activeClass,
      mode,
      memberNames: names,
      seatOrGroup: seat,
      worksheetId,
      track,
      activeSection: progressPct >= 80 ? 'bonus' : progressPct >= 50 ? 'challenge' : 'discover',
      progressPct,
      wordBankCount,
      needHelp: Boolean(opts.needHelp),
      submitted: Boolean(opts.submitted),
      bonusUnlocked: progressPct >= 80,
      bonusCompleted: Boolean(opts.bonusCompleted),
      starsAwarded: opts.starsAwarded ?? 0,
      teacherNudge: '',
      answers,
      updatedAtMs: now - Math.floor(Math.random() * 45000),
    };
  };

  const sims: StudentSubmissionRecord[] = [
    makeSub(
      `sim_${worksheetId}_1`,
      'pair',
      'A: Amy (4) · B: Ben (15)',
      'Pair 2',
      'challenge',
      { ...fullSample, [`${worksheetId}_bonus_done`]: true },
      { submitted: true, bonusCompleted: true, starsAwarded: 5 },
    ),
    makeSub(
      `sim_${worksheetId}_2`,
      'group',
      'A: Chloe · B: David · C: Eva · D: Felix · E: Grace',
      'Group 3',
      'guided',
      nearlyDone,
      { submitted: false },
    ),
    makeSub(
      `sim_${worksheetId}_3`,
      'solo',
      'Marcus (18)',
      'Seat 18',
      'guided',
      partialEarly,
      { needHelp: true },
    ),
    makeSub(
      `sim_${worksheetId}_4`,
      'pair',
      'A: Sophie (9) · B: Lucas (22)',
      'Pair 6',
      'challenge',
      partialMid,
      { submitted: false },
    ),
  ];

  const existing = readLocalSubmissions(code).filter((s) => !s.submissionId.startsWith('sim_'));
  const combined = [...existing, ...sims];
  writeLocalSubmissions(code, combined);
  return combined;
}
