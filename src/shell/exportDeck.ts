import PptxGenJS from 'pptxgenjs';
import {
  ACTIVE_LESSON_EDIT_META,
  ACTIVE_TEACHER_NOTES,
  ACTIVE_UNIT_CONFIG,
  getSlideText,
} from '../lessons/activeLesson';
import {
  DEFAULT_RANDOMISER_CONFIG,
  RandomiserConfig,
} from './ClassroomRandomiserModal';
import {
  CLASS_CODES,
  ClassPointsMap,
  LESSON_IDS,
  LessonId,
  StudentSubmissionRecord,
} from './types';

export interface BakedExportConfig {
  exportedAt: string;
  schoolName: string;
  textOverrides: Record<string, string>;
  classPoints: ClassPointsMap;
  deletedByLesson?: Record<LessonId, number[]>;
  randomiserConfig?: RandomiserConfig;
}

export interface ClassroomBackupJson {
  version: 1;
  exportedAt: string;
  unitId: string;
  schoolName: string;
  textOverrides: Record<string, string>;
  deletedByLesson: Record<LessonId, number[]>;
  classPoints: ClassPointsMap;
  teacherPin?: string;
  randomiserConfig?: RandomiserConfig;
}

declare global {
  interface Window {
    __CLASSPULSE_BAKED_CONFIG__?: BakedExportConfig;
  }
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function serializeDeletedMap(
  deletedByLesson: Record<LessonId, Set<number>>,
): Record<LessonId, number[]> {
  return {
    l1: Array.from(deletedByLesson.l1 || []),
    l2: Array.from(deletedByLesson.l2 || []),
    l3: Array.from(deletedByLesson.l3 || []),
    l4: Array.from(deletedByLesson.l4 || []),
    l5: Array.from(deletedByLesson.l5 || []),
  };
}

export function exportCustomizationsJson(opts: {
  schoolName: string;
  textOverrides: Record<string, string>;
  deletedByLesson: Record<LessonId, Set<number>>;
  classPoints: ClassPointsMap;
  teacherPin: string;
  randomiserConfig: RandomiserConfig;
}): void {
  const payload: ClassroomBackupJson = {
    version: 1,
    exportedAt: new Date().toISOString(),
    unitId: ACTIVE_UNIT_CONFIG.unitId,
    schoolName: opts.schoolName,
    textOverrides: opts.textOverrides,
    deletedByLesson: serializeDeletedMap(opts.deletedByLesson),
    classPoints: opts.classPoints,
    teacherPin: opts.teacherPin,
    randomiserConfig: opts.randomiserConfig,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `yaumati-2050-customizations-${stamp}.json`);
}

export function parseCustomizationsJson(rawText: string): ClassroomBackupJson | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<ClassroomBackupJson>;
    if (!parsed || typeof parsed !== 'object') return null;

    const schoolName =
      typeof parsed.schoolName === 'string' && parsed.schoolName.trim()
        ? parsed.schoolName.trim().slice(0, 120)
        : ACTIVE_UNIT_CONFIG.defaultSchoolName;

    const textOverrides: Record<string, string> = {};
    if (parsed.textOverrides && typeof parsed.textOverrides === 'object') {
      Object.entries(parsed.textOverrides).forEach(([k, v]) => {
        if (typeof v === 'string') textOverrides[k] = v.slice(0, 800);
      });
    }

    const deletedByLesson: Record<LessonId, number[]> = {
      l1: [],
      l2: [],
      l3: [],
      l4: [],
      l5: [],
    };
    if (parsed.deletedByLesson && typeof parsed.deletedByLesson === 'object') {
      LESSON_IDS.forEach((lid) => {
        const arr = (parsed.deletedByLesson as Record<string, unknown>)[lid];
        const maxLen = ACTIVE_TEACHER_NOTES[lid].length;
        if (Array.isArray(arr)) {
          deletedByLesson[lid] = arr
            .filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < maxLen);
        }
      });
    }

    const classPoints: ClassPointsMap = { '5A': 0, '5B': 0, '5C': 0, '5D': 0, '5E': 0 };
    if (parsed.classPoints && typeof parsed.classPoints === 'object') {
      CLASS_CODES.forEach((cls) => {
        const val = (parsed.classPoints as Record<string, unknown>)[cls];
        if (typeof val === 'number' && Number.isFinite(val)) {
          classPoints[cls] = Math.max(0, Math.min(9999, Math.round(val)));
        }
      });
    }

    const teacherPin =
      typeof parsed.teacherPin === 'string' && parsed.teacherPin.trim().length >= 4
        ? parsed.teacherPin.trim().slice(0, 8)
        : undefined;

    let randomiserConfig: RandomiserConfig | undefined;
    if (parsed.randomiserConfig && typeof parsed.randomiserConfig === 'object') {
      const rc = parsed.randomiserConfig;
      const rosters = { ...DEFAULT_RANDOMISER_CONFIG.rosters };
      if (rc.rosters && typeof rc.rosters === 'object') {
        CLASS_CODES.forEach((cls) => {
          const list = (rc.rosters as Record<string, unknown>)[cls];
          if (Array.isArray(list)) {
            rosters[cls] = list
              .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
              .slice(0, 45);
          }
        });
      }
      randomiserConfig = {
        studentCount:
          typeof rc.studentCount === 'number'
            ? Math.max(1, Math.min(45, Math.round(rc.studentCount)))
            : DEFAULT_RANDOMISER_CONFIG.studentCount,
        groupCount:
          typeof rc.groupCount === 'number'
            ? Math.max(2, Math.min(20, Math.round(rc.groupCount)))
            : DEFAULT_RANDOMISER_CONFIG.groupCount,
        pairCount:
          typeof rc.pairCount === 'number'
            ? Math.max(2, Math.min(20, Math.round(rc.pairCount)))
            : DEFAULT_RANDOMISER_CONFIG.pairCount,
        rosters,
      };
    }

    return {
      version: 1,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      unitId: ACTIVE_UNIT_CONFIG.unitId,
      schoolName,
      textOverrides,
      deletedByLesson,
      classPoints,
      teacherPin,
      randomiserConfig,
    };
  } catch {
    return null;
  }
}

function csvCell(val: string | number | boolean): string {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSubmissionsCsv(opts: {
  roomId: string;
  schoolName: string;
  submissions: StudentSubmissionRecord[];
  classPoints: ClassPointsMap;
}): void {
  const headers = [
    'Room Code',
    'School',
    'Class',
    'Seat / Group',
    'Mode',
    'Student Name(s)',
    'Worksheet',
    'Track',
    'Progress (%)',
    'Word Bank Count',
    'Submitted',
    'Bonus Unlocked',
    'Bonus Completed',
    'Stars Awarded',
    'Class Total Points',
  ];

  const rows = opts.submissions.map((s) => [
    opts.roomId,
    opts.schoolName,
    s.className,
    s.seatOrGroup,
    s.mode.toUpperCase(),
    s.memberNames,
    s.worksheetId.toUpperCase(),
    s.track,
    s.progressPct,
    s.wordBankCount,
    s.submitted ? 'Yes' : 'No',
    s.bonusUnlocked ? 'Yes' : 'No',
    s.bonusCompleted ? 'Yes' : 'No',
    s.starsAwarded,
    opts.classPoints[s.className] ?? 0,
  ]);

  const csvLines = [
    headers.map(csvCell).join(','),
    ...rows.map((r) => r.map(csvCell).join(',')),
  ];

  const blob = new Blob([`\uFEFF${csvLines.join('\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `yaumati-2050-room-${opts.roomId}-${stamp}.csv`);
}

export async function exportOfflineHtml(opts: {
  schoolName: string;
  textOverrides: Record<string, string>;
  classPoints: ClassPointsMap;
  deletedByLesson: Record<LessonId, Set<number>>;
  randomiserConfig: RandomiserConfig;
}): Promise<boolean> {
  const res = await fetch('/yaumati-2050-offline-template.txt', { cache: 'no-store' });
  if (!res.ok) {
    return false;
  }
  const templateHtml = await res.text();
  if (!templateHtml.includes('</head>')) {
    return false;
  }

  const config: BakedExportConfig = {
    exportedAt: new Date().toISOString(),
    schoolName: opts.schoolName,
    textOverrides: opts.textOverrides,
    classPoints: opts.classPoints,
    deletedByLesson: serializeDeletedMap(opts.deletedByLesson),
    randomiserConfig: opts.randomiserConfig,
  };

  const safeJson = JSON.stringify(config).replace(/</g, '\\u003c');
  const scriptTag = `<script>window.__CLASSPULSE_BAKED_CONFIG__ = ${safeJson};</script>\n</head>`;
  const finalHtml = templateHtml.replace('</head>', scriptTag);

  const blob = new Blob([finalHtml], { type: 'text/html;charset=utf-8' });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `yaumati-2050-offline-presentation-${stamp}.html`);
  return true;
}

export async function exportPowerPointDeck(opts: {
  scope: 'current' | 'all';
  activeLessonId: LessonId;
  schoolName: string;
  textOverrides: Record<string, string>;
  deletedByLesson: Record<LessonId, Set<number>>;
}): Promise<number> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = opts.schoolName;
  pptx.title = ACTIVE_UNIT_CONFIG.unitTitle;
  pptx.subject = 'Primary 5 NET Interactive Unit — Yaumati 2050';

  const lessonsToExport: LessonId[] =
    opts.scope === 'all' ? LESSON_IDS : [opts.activeLessonId];

  let slideCount = 0;

  for (const lessonId of lessonsToExport) {
    const manifest = ACTIVE_UNIT_CONFIG.lessons.find((l) => l.id === lessonId)!;
    const notes = ACTIVE_TEACHER_NOTES[lessonId];
    const deleted = opts.deletedByLesson[lessonId] || new Set<number>();

    notes.forEach((note, idx) => {
      if (deleted.has(idx)) return;
      slideCount += 1;

      const slide = pptx.addSlide();
      slide.background = { color: '0B1220' };

      slide.addShape(pptx.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 13.333,
        h: 0.62,
        fill: { color: '111C30' },
        line: { color: '1E293B', width: 0.75 },
      });

      slide.addText(
        `${opts.schoolName}  ·  ${manifest.shortLabel}: ${manifest.title}`,
        {
          x: 0.55,
          y: 0.14,
          w: 9.8,
          h: 0.35,
          fontSize: 11,
          bold: true,
          color: '38BDF8',
          fontFace: 'Calibri',
        },
      );

      slide.addText(`Slide ${idx + 1} / ${notes.length}  ·  ${note.mins}`, {
        x: 10.5,
        y: 0.14,
        w: 2.3,
        h: 0.35,
        align: 'right',
        fontSize: 11,
        bold: true,
        color: 'FBBF24',
        fontFace: 'Consolas',
      });

      const editFields = ACTIVE_LESSON_EDIT_META[lessonId]?.[idx] || [];
      const titleField = editFields.find((f) => f.key.endsWith('_title'));
      const resolvedTitle = titleField
        ? getSlideText(opts.textOverrides, lessonId, idx, titleField.key)
        : note.title;

      slide.addText(resolvedTitle, {
        x: 0.6,
        y: 0.92,
        w: 12.1,
        h: 0.85,
        fontSize: 30,
        bold: true,
        color: 'FFFFFF',
        fontFace: 'Calibri',
      });

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6,
        y: 1.95,
        w: 12.1,
        h: 3.15,
        fill: { color: '131F35' },
        line: { color: '334155', width: 1 },
        rectRadius: 0.14,
      });

      const promptFields = editFields.filter((f) => !f.key.endsWith('_title'));
      const primaryBody =
        promptFields.length > 0
          ? promptFields
              .map(
                (f) =>
                  `${f.label}: ${getSlideText(opts.textOverrides, lessonId, idx, f.key)}`,
              )
              .join('\n\n')
          : `${note.edbFocus}\n\nActivity Focus: ${note.teacherCue}`;

      slide.addText(primaryBody, {
        x: 0.9,
        y: 2.2,
        w: 11.5,
        h: 2.65,
        fontSize: 18,
        color: 'E2E8F0',
        valign: 'top',
        fontFace: 'Calibri',
        breakLine: true,
      });

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6,
        y: 5.32,
        w: 5.9,
        h: 1.45,
        fill: { color: '0F2922' },
        line: { color: '10B981', width: 0.9 },
        rectRadius: 0.12,
      });
      slide.addText('Guided Support (3 Stars)', {
        x: 0.82,
        y: 5.44,
        w: 5.4,
        h: 0.3,
        fontSize: 12,
        bold: true,
        color: '34D399',
        fontFace: 'Calibri',
      });
      slide.addText(note.supportTip, {
        x: 0.82,
        y: 5.76,
        w: 5.4,
        h: 0.9,
        fontSize: 13,
        color: 'D1FAE5',
        valign: 'top',
        fontFace: 'Calibri',
      });

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 6.8,
        y: 5.32,
        w: 5.9,
        h: 1.45,
        fill: { color: '1B1F3B' },
        line: { color: '818CF8', width: 0.9 },
        rectRadius: 0.12,
      });
      slide.addText('Challenge Stretch (5 Stars)', {
        x: 7.02,
        y: 5.44,
        w: 5.4,
        h: 0.3,
        fontSize: 12,
        bold: true,
        color: 'A5B4FC',
        fontFace: 'Calibri',
      });
      slide.addText(note.stretchTip, {
        x: 7.02,
        y: 5.76,
        w: 5.4,
        h: 0.9,
        fontSize: 13,
        color: 'E0E7FF',
        valign: 'top',
        fontFace: 'Calibri',
      });

      slide.addText(
        `HK EDB Focus: ${note.edbFocus}  ${note.offlineCardRef ? `| Offline Card #${note.offlineCardRef}` : ''}`,
        {
          x: 0.6,
          y: 6.96,
          w: 12.1,
          h: 0.32,
          fontSize: 10,
          color: '94A3B8',
          fontFace: 'Calibri',
        },
      );

      const speakerLines = [
        `[${manifest.shortLabel} · Slide ${idx + 1} · ${note.mins}]`,
        `HK EDB Curriculum Focus: ${note.edbFocus}`,
        `Teacher Cue: ${note.teacherCue}`,
        `Support (3★): ${note.supportTip}`,
        `Stretch (5★): ${note.stretchTip}`,
        note.answerKey ? `Answer Key: ${note.answerKey}` : '',
        note.offlineCardRef ? `Offline Backup: Laminated Visual Card #${note.offlineCardRef}` : '',
      ].filter(Boolean);
      slide.addNotes(speakerLines.join('\n'));
    });
  }

  const rubricSlide = pptx.addSlide();
  rubricSlide.background = { color: '0B1220' };
  rubricSlide.addText('HK EDB Curriculum & Catholic Values Assessment Rubric', {
    x: 0.55,
    y: 0.4,
    w: 12.2,
    h: 0.55,
    fontSize: 24,
    bold: true,
    color: 'FFFFFF',
    fontFace: 'Calibri',
  });
  rubricSlide.addText(`${opts.schoolName} · ${ACTIVE_UNIT_CONFIG.unitTitle}`, {
    x: 0.55,
    y: 0.95,
    w: 12.2,
    h: 0.32,
    fontSize: 12,
    color: '38BDF8',
    fontFace: 'Calibri',
  });

  const tableRows: PptxGenJS.TableRow[] = [
    [
      { text: 'Domain', options: { bold: true, color: 'FFFFFF', fill: { color: '1E293B' } } },
      { text: '3 Stars (Emerging)', options: { bold: true, color: 'FFFFFF', fill: { color: '1E293B' } } },
      { text: '4 Stars (Developing)', options: { bold: true, color: 'FFFFFF', fill: { color: '1E293B' } } },
      { text: '5 Stars (Proficient)', options: { bold: true, color: 'FFFFFF', fill: { color: '1E293B' } } },
    ],
    ...ACTIVE_UNIT_CONFIG.rubric.map((r) => [
      { text: `${r.domain}\n(${r.sublabel})`, options: { bold: true, color: 'F8FAFC', fill: { color: '111C30' } } },
      { text: r.stars3, options: { color: 'CBD5E1', fill: { color: '0F172A' } } },
      { text: r.stars4, options: { color: 'CBD5E1', fill: { color: '0F172A' } } },
      { text: r.stars5, options: { color: 'E0F2FE', fill: { color: '0F172A' } } },
    ]),
  ];

  rubricSlide.addTable(tableRows, {
    x: 0.55,
    y: 1.45,
    w: 12.2,
    colW: [2.6, 3.2, 3.2, 3.2],
    fontSize: 11,
    border: { type: 'solid', color: '334155', pt: 0.75 },
    valign: 'top',
  });

  const stamp = new Date().toISOString().slice(0, 10);
  const fileName =
    opts.scope === 'all'
      ? `yaumati-2050-full-5-lessons-${stamp}.pptx`
      : `yaumati-2050-${opts.activeLessonId}-${stamp}.pptx`;

  await pptx.writeFile({ fileName });
  return slideCount + 1;
}
