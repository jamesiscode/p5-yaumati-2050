import { LessonId, SlideEditField } from '../../shell/types';

// Shared Universal Slides (indices 0..3 across every lesson)
const UNIVERSAL_EDIT_FIELDS: Record<number, SlideEditField[]> = {
  0: [
    { key: 'u_0_title', label: 'Unit Title', defaultValue: 'Yaumati: Past, Present & Future (5-Lesson Unit)' },
    {
      key: 'u_0_question',
      label: 'Big Unit Question',
      multiline: true,
      defaultValue:
        "How did Yaumati grow from a traditional fishing & market community into today's busy city—and how can we design a greener, fairer, and more caring Yaumati by 2050?",
    },
  ],
  1: [
    { key: 'u_1_title', label: 'Slide Title', defaultValue: '30-Second Tablet Check & Class Points' },
    {
      key: 'u_1_pts1',
      label: '+1 Point Rule',
      defaultValue: 'Speaking English actively, helping your partner, staying on time.',
    },
    {
      key: 'u_1_pts2',
      label: '+2 Points Rule',
      defaultValue: 'Using 3+ Word Bank words in full sentences & respectful peer feedback.',
    },
  ],
  2: [
    { key: 'u_2_title', label: 'Slide Title', defaultValue: 'Universal 3-Mode Role Card' },
  ],
  3: [
    { key: 'u_3_title', label: 'Slide Title', defaultValue: 'Universal Star Rubric' },
  ],
};

export const LESSON_EDIT_META: Record<LessonId, Record<number, SlideEditField[]>> = {
  l1: {
    ...UNIVERSAL_EDIT_FIELDS,
    4: [
      { key: 'l1_4_title', label: 'Slide Title', defaultValue: 'Time Travel Freeze: Old Yaumati!' },
      {
        key: 'l1_4_prompt',
        label: 'Warm-Up Prompt',
        multiline: true,
        defaultValue:
          'Stand up beside your desk! Act out life in old Yaumati when the teacher calls each scene—then FREEZE when the bell rings!',
      },
    ],
    5: [
      { key: 'l1_5_title', label: 'Slide Title', defaultValue: 'Old Yaumati Photo Quiz' },
      {
        key: 'l1_5_q',
        label: 'Quiz Question',
        multiline: true,
        defaultValue:
          'Which famous Yaumati landmark was built in 1913 with red-brick walls to sell fresh fruit from around the world?',
      },
      { key: 'l1_5_a', label: 'Answer', defaultValue: 'The Yau Ma Tei Wholesale Fruit Market!' },
    ],
    6: [
      { key: 'l1_6_title', label: 'Slide Title', defaultValue: '3 Places on My Way to School' },
      {
        key: 'l1_6_prompt',
        label: 'SPARK Prompt',
        multiline: true,
        defaultValue:
          'Think about your walk to Yaumati Catholic Primary School. Write down or sketch 3 places you pass every morning.',
      },
    ],
    7: [
      { key: 'l1_7_title', label: 'Slide Title', defaultValue: 'Famous Places in Old Yaumati' },
    ],
    8: [
      { key: 'l1_8_title', label: 'Slide Title', defaultValue: 'Past Simple Grammar & True/False' },
    ],
    9: [
      { key: 'l1_9_title', label: 'Slide Title', defaultValue: 'Describe Life in Old Yaumati' },
      {
        key: 'l1_9_task',
        label: 'Challenge Task',
        multiline: true,
        defaultValue:
          'Describe what Yaumati was like in the past and why we feel grateful for our history. Choose Option 1 (Guided) or Option 2 (Challenge).',
      },
    ],
    10: [
      { key: 'l1_10_title', label: 'Slide Title', defaultValue: 'Class Share & Exit Check' },
      {
        key: 'l1_10_exit',
        label: 'Exit Ticket Frame',
        defaultValue: '"In the past, people in Yaumati used to __________________________."',
      },
    ],
  },
  l2: {
    ...UNIVERSAL_EDIT_FIELDS,
    4: [
      { key: 'l2_4_title', label: 'Slide Title', defaultValue: 'Clap (Past) or Stomp (Present)?' },
      {
        key: 'l2_4_prompt',
        label: 'Movement Instruction',
        multiline: true,
        defaultValue:
          'Listen carefully! CLAP TWICE if it describes Old Yaumati (Past). STOMP TWICE if it describes Yaumati Today (Present)!',
      },
    ],
    5: [
      { key: 'l2_5_title', label: 'Slide Title', defaultValue: '1960 vs. 2026 Spot-the-Difference' },
      {
        key: 'l2_5_prompt',
        label: 'Discussion Question',
        multiline: true,
        defaultValue:
          'Look at the 1960 and 2026 photos of Nathan Road / Yaumati: What is the biggest change in buildings, transport, and street space?',
      },
    ],
    6: [
      { key: 'l2_6_title', label: 'Slide Title', defaultValue: '2 Stars & 1 Problem in Yaumati Today' },
    ],
    7: [
      { key: 'l2_7_title', label: 'Slide Title', defaultValue: 'Comparing Then & Now' },
    ],
    8: [
      { key: 'l2_8_title', label: 'Slide Title', defaultValue: 'Neighbourhood Fairness & Care Audit' },
    ],
    9: [
      { key: 'l2_9_title', label: 'Slide Title', defaultValue: 'Compare & Critique Our Neighbourhood' },
    ],
    10: [
      { key: 'l2_10_title', label: 'Slide Title', defaultValue: 'Class Share & Exit Check' },
      {
        key: 'l2_10_exit',
        label: 'Exit Ticket Frame',
        defaultValue:
          '"In the past, Yaumati had ____________________, but now there is/are ____________________."',
      },
    ],
  },
  l3: {
    ...UNIVERSAL_EDIT_FIELDS,
    4: [
      { key: 'l3_4_title', label: 'Slide Title', defaultValue: "Walk in Someone Else's Shoes!" },
    ],
    5: [
      { key: 'l3_5_title', label: 'Slide Title', defaultValue: 'Community Voices Quiz' },
      {
        key: 'l3_5_q',
        label: 'Quiz Question',
        multiline: true,
        defaultValue: 'Why does Grandma Chan (82) find walking near street markets difficult?',
      },
      {
        key: 'l3_5_a',
        label: 'Answer',
        multiline: true,
        defaultValue: 'Because boxes block the narrow pavement and there are few shaded benches to rest!',
      },
    ],
    6: [
      { key: 'l3_6_title', label: 'Slide Title', defaultValue: 'Who Needs a Helping Hand in Yaumati?' },
    ],
    7: [
      { key: 'l3_7_title', label: 'Slide Title', defaultValue: 'Matching Community Voices to Caring Solutions' },
    ],
    8: [
      { key: 'l3_8_title', label: 'Slide Title', defaultValue: 'Our Community Care Pledge' },
    ],
    9: [
      { key: 'l3_9_title', label: 'Slide Title', defaultValue: 'Care Pledge Share & Bridge to 2050' },
    ],
  },
  l4: {
    ...UNIVERSAL_EDIT_FIELDS,
    4: [
      { key: 'l4_4_title', label: 'Slide Title', defaultValue: 'Welcome to Yaumati 2050!' },
    ],
    5: [
      { key: 'l4_5_title', label: 'Slide Title', defaultValue: 'Green & Caring Cities of the Future' },
    ],
    6: [
      { key: 'l4_6_title', label: 'Slide Title', defaultValue: '3 Wishes for Yaumati in 2050' },
    ],
    7: [
      { key: 'l4_7_title', label: 'Slide Title', defaultValue: 'Our 2050 Yaumati Blueprint (First Conditional)' },
    ],
    8: [
      { key: 'l4_8_title', label: 'Slide Title', defaultValue: 'Drafting Our 2050 Pitch Script' },
    ],
    9: [
      { key: 'l4_9_title', label: 'Slide Title', defaultValue: 'Blueprint Readiness Check' },
    ],
  },
  l5: {
    ...UNIVERSAL_EDIT_FIELDS,
    4: [
      { key: 'l5_4_title', label: 'Slide Title', defaultValue: 'Power Pose & Clear Speaker Warm-Up!' },
    ],
    5: [
      { key: 'l5_5_title', label: 'Slide Title', defaultValue: '60-Second Pitch Rehearsal' },
    ],
    6: [
      { key: 'l5_6_title', label: 'Slide Title', defaultValue: 'Live 2050 Showcase & Gallery Walk' },
    ],
    7: [
      { key: 'l5_7_title', label: 'Slide Title', defaultValue: 'My 5-Lesson Unit Reflection' },
    ],
    8: [
      { key: 'l5_8_title', label: 'Slide Title', defaultValue: 'Class Points Finale & Future Citizen Awards!' },
    ],
  },
};

export function getSlideText(
  overrides: Record<string, string>,
  lessonId: LessonId,
  slideIdx: number,
  key: string,
): string {
  if (Object.prototype.hasOwnProperty.call(overrides, key)) {
    return overrides[key];
  }
  const fields = LESSON_EDIT_META[lessonId]?.[slideIdx] || [];
  const match = fields.find((f) => f.key === key);
  return match ? match.defaultValue : '';
}
