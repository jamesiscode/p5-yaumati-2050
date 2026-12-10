export type ClassCode = '5A' | '5B' | '5C' | '5D' | '5E';
export type GroupingMode = 'all' | 'solo' | 'pair' | 'group';
export type StudentMode = 'solo' | 'pair' | 'group';
export type LessonId = 'l1' | 'l2' | 'l3' | 'l4' | 'l5';
export type WorksheetId = 'ws1' | 'ws2' | 'ws3' | 'ws4' | 'ws5';
export type WorksheetTrack = 'guided' | 'challenge';
export type WorksheetSectionKey = 'spark' | 'discover' | 'wordbank' | 'challenge' | 'bonus';
export type BonusGateMode = 'auto' | 'locked' | 'open';
export type AppWorkspaceView = 'slides' | 'worksheets' | 'monitor' | 'resources';

export const CLASS_CODES: ClassCode[] = ['5A', '5B', '5C', '5D', '5E'];
export const LESSON_IDS: LessonId[] = ['l1', 'l2', 'l3', 'l4', 'l5'];
export const WORKSHEET_IDS: WorksheetId[] = ['ws1', 'ws2', 'ws3', 'ws4', 'ws5'];

export interface SlideEditField {
  key: string;
  label: string;
  defaultValue: string;
  multiline?: boolean;
}

export interface SlideTeacherNote {
  lessonId: LessonId;
  slideIndex: number;
  slideNumber: number;
  title: string;
  mins: string;
  edbFocus: string;
  teacherCue: string;
  supportTip: string;
  stretchTip: string;
  offlineCardRef?: number;
  answerKey?: string;
}

export interface LessonManifest {
  id: LessonId;
  shortLabel: string;
  title: string;
  subtitle: string;
  worksheetId: WorksheetId;
  slideCount: number;
  offlineCardNum: number;
}

export interface OfflineCardDef {
  id: number;
  lessonId: LessonId;
  title: string;
  subtitle: string;
  bullets: { label: string; text: string }[];
  artId: 'landmarks' | 'thenNow' | 'voices' | 'tech2050' | 'showcase';
}

export interface RubricRow {
  domain: string;
  sublabel: string;
  stars3: string;
  stars4: string;
  stars5: string;
}

export interface UnitConfig {
  unitId: string;
  defaultSchoolName: string;
  unitTitle: string;
  unitSubtitle: string;
  gradeLabel: string;
  catholicValuesTitle: string;
  catholicValuesCopy: string;
  lessons: LessonManifest[];
  offlineCards: OfflineCardDef[];
  rubric: RubricRow[];
}

export type ClassPointsMap = Record<ClassCode, number>;

export interface ClassroomRoomState {
  roomId: string;
  ownerId: string;
  schoolName: string;
  unitId: string;
  activeLessonId: LessonId;
  activeSlideIndex: number;
  activeClass: ClassCode;
  groupingMode: GroupingMode;
  screenFrozen: boolean;
  followTeacherSlide: boolean;
  unlockedWorksheets: WorksheetId[];
  unlockedSections: WorksheetSectionKey[];
  bonusGate: BonusGateMode;
  spotlightSubmissionId: string;
  classPoints: ClassPointsMap;
  status: 'active' | 'archived';
}

export interface StudentSubmissionRecord {
  submissionId: string;
  roomId: string;
  studentUid: string;
  className: ClassCode;
  mode: StudentMode;
  memberNames: string;
  seatOrGroup: string;
  worksheetId: WorksheetId;
  track: WorksheetTrack;
  activeSection: WorksheetSectionKey;
  progressPct: number;
  wordBankCount: number;
  needHelp: boolean;
  submitted: boolean;
  bonusUnlocked: boolean;
  bonusCompleted: boolean;
  starsAwarded: number;
  teacherNudge: string;
  answers: Record<string, string | boolean | string[]>;
  updatedAtMs: number;
}

export interface ConfettiPiece {
  id: number;
  left: number;
  color: string;
  delay: number;
  duration: number;
  size: number;
}
