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
      { key: 'l1_5_title', label: 'Slide Title', defaultValue: 'Movement Activity: Follow the Fruit!' },
      {
        key: 'l1_5_prompt',
        label: 'Warm-Up Instruction',
        multiline: true,
        defaultValue:
          'Time to get moving! Follow the 6 fruit exercises, turn on the rhythm beat, and warm up your brain for learning!',
      },
    ],
    6: [
      { key: 'l1_6_title', label: 'Slide Title', defaultValue: 'Old Yaumati Photo Quiz & Clue Hunt' },
      {
        key: 'l1_6_q',
        label: 'Quiz Question',
        multiline: true,
        defaultValue:
          'Which famous Yaumati landmark was built in 1913 with red-brick walls to sell fresh fruit from around the world?',
      },
      { key: 'l1_6_a', label: 'Answer', defaultValue: 'The Yau Ma Tei Wholesale Fruit Market!' },
    ],
    7: [
      { key: 'l1_7_title', label: 'Slide Title', defaultValue: 'SPARK: Two Local Places Near School' },
      {
        key: 'l1_7_prompt',
        label: 'SPARK Prompt',
        multiline: true,
        defaultValue:
          'Pick two local places near Yaumati Catholic Primary School, complete what we can see or notice there, and choose one to explore today on Worksheet 1.',
      },
    ],
    8: [
      { key: 'l1_8_title', label: 'Slide Title', defaultValue: 'Vocabulary & Syllable Drill: 4 Landmarks' },
    ],
    9: [
      { key: 'l1_9_title', label: 'Slide Title', defaultValue: 'DISCOVER: 4 Famous Places in Old Yaumati' },
    ],
    10: [
      { key: 'l1_10_title', label: 'Slide Title', defaultValue: 'Grammar Lab: Past Simple & "used to"' },
    ],
    11: [
      { key: 'l1_11_title', label: 'Slide Title', defaultValue: 'Oral Check: True/False & Summary Sentence' },
    ],
    12: [
      { key: 'l1_12_title', label: 'Slide Title', defaultValue: 'Oral Rehearsal & Word Bank Speed-Match' },
    ],
    13: [
      { key: 'l1_13_title', label: 'Slide Title', defaultValue: 'Describe Life in Old Yaumati (+ Bonus)' },
      {
        key: 'l1_13_task',
        label: 'Challenge Task',
        multiline: true,
        defaultValue:
          'Describe what Yaumati was like in the past and why we feel grateful for our heritage. Choose Option 1 (Guided) or Option 2 (Challenge).',
      },
    ],
    14: [
      { key: 'l1_14_title', label: 'Slide Title', defaultValue: 'Class Share, Praise & Exit Ticket' },
      {
        key: 'l1_14_exit',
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
      { key: 'l2_5_title', label: 'Slide Title', defaultValue: '1960 vs. 2026 Split-Screen Detective' },
      {
        key: 'l2_5_prompt',
        label: 'Discussion Question',
        multiline: true,
        defaultValue:
          'Inspect 1960 vs. 2026 Yaumati! Tap each clue category to compare how buildings, transport, street space, and air have changed.',
      },
    ],
    6: [
      { key: 'l2_6_title', label: 'Slide Title', defaultValue: 'SPARK: 2 Street Observations Today' },
    ],
    7: [
      { key: 'l2_7_title', label: 'Slide Title', defaultValue: 'Grammar Lab: Past vs. Present Contrast' },
    ],
    8: [
      { key: 'l2_8_title', label: 'Slide Title', defaultValue: 'DISCOVER: 1960 vs. Now (4-Box Trail)' },
    ],
    9: [
      { key: 'l2_9_title', label: 'Slide Title', defaultValue: 'Values Lens: Who Shares Yaumati’s Sidewalks?' },
    ],
    10: [
      { key: 'l2_10_title', label: 'Slide Title', defaultValue: 'Civic Fairness Check & Summary Sentence' },
    ],
    11: [
      { key: 'l2_11_title', label: 'Slide Title', defaultValue: 'Linkers Clinic: Contrast with "However" & "so"' },
    ],
    12: [
      { key: 'l2_12_title', label: 'Slide Title', defaultValue: 'BIG CHALLENGE: Compare & Critique (+ Bonus)' },
    ],
    13: [
      { key: 'l2_13_title', label: 'Slide Title', defaultValue: 'Pair Peer Check: 2 Stars & 1 Grammar Fix' },
    ],
    14: [
      { key: 'l2_14_title', label: 'Slide Title', defaultValue: 'Class Share & Exit Check' },
      {
        key: 'l2_14_exit',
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
      { key: 'l3_5_title', label: 'Slide Title', defaultValue: 'Community Voices Explorer & Quiz' },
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
      { key: 'l3_6_title', label: 'Slide Title', defaultValue: 'SPARK: Who Needs a Helping Hand?' },
    ],
    7: [
      { key: 'l3_7_title', label: 'Slide Title', defaultValue: 'Grammar Lab: Modals of Care + "so that"' },
    ],
    8: [
      { key: 'l3_8_title', label: 'Slide Title', defaultValue: 'DISCOVER: 4 Caring Solutions for Yaumati' },
    ],
    9: [
      { key: 'l3_9_title', label: 'Slide Title', defaultValue: 'Kindness Hero Role-Play Lab' },
    ],
    10: [
      { key: 'l3_10_title', label: 'Slide Title', defaultValue: 'Word Bank Values Check: Empathy & Respect' },
    ],
    11: [
      { key: 'l3_11_title', label: 'Slide Title', defaultValue: 'BIG CHALLENGE: Community Care Pledge (+ Bonus)' },
    ],
    12: [
      { key: 'l3_12_title', label: 'Slide Title', defaultValue: 'Table & Pair Spoken Rehearsal' },
    ],
    13: [
      { key: 'l3_13_title', label: 'Slide Title', defaultValue: 'Spotlight Readings & Kindness Shoutouts' },
    ],
    14: [
      { key: 'l3_14_title', label: 'Slide Title', defaultValue: 'Exit Check & Bridge to 2050 Design Studio' },
    ],
  },

  l4: {
    ...UNIVERSAL_EDIT_FIELDS,
    4: [
      { key: 'l4_4_title', label: 'Slide Title', defaultValue: 'Welcome to Yaumati 2050! Future Warm-Up' },
    ],
    5: [
      { key: 'l4_5_title', label: 'Slide Title', defaultValue: 'Green, Caring & Heritage Cities Explorer' },
    ],
    6: [
      { key: 'l4_6_title', label: 'Slide Title', defaultValue: 'SPARK: 2 Yaumati Problems & Target Spot' },
    ],
    7: [
      { key: 'l4_7_title', label: 'Slide Title', defaultValue: 'Grammar Lab: First Conditional Builder' },
    ],
    8: [
      { key: 'l4_8_title', label: 'Slide Title', defaultValue: 'Spot Selector & 2050 Stamp Studio Briefing' },
    ],
    9: [
      { key: 'l4_9_title', label: 'Slide Title', defaultValue: 'DISCOVER: 4-Box Brainstorm (Eco, Caring, Heritage)' },
    ],
    10: [
      { key: 'l4_10_title', label: 'Slide Title', defaultValue: 'BIG CHALLENGE A: Design & Label Your 2050 Blueprint' },
    ],
    11: [
      { key: 'l4_11_title', label: 'Slide Title', defaultValue: 'Pitch Anatomy & Future Modals (will/could/might)' },
    ],
    12: [
      { key: 'l4_12_title', label: 'Slide Title', defaultValue: 'BIG CHALLENGE B: Write Your 2050 Pitch Script (+ Bonus)' },
    ],
    13: [
      { key: 'l4_13_title', label: 'Slide Title', defaultValue: 'Whisper Rehearsal & Partner Check' },
    ],
    14: [
      { key: 'l4_14_title', label: 'Slide Title', defaultValue: 'Blueprint Readiness Check & L5 Preview' },
    ],
  },

  l5: {
    ...UNIVERSAL_EDIT_FIELDS,
    4: [
      { key: 'l5_4_title', label: 'Slide Title', defaultValue: 'Power Pose & Clear Speaker Warm-Up!' },
    ],
    5: [
      { key: 'l5_5_title', label: 'Slide Title', defaultValue: 'Speaker Toolkit: Signposts & Q&A Rescue Cards' },
    ],
    6: [
      { key: 'l5_6_title', label: 'Slide Title', defaultValue: 'SPARK: 2 Design Improvements & 60s Rehearsal' },
    ],
    7: [
      { key: 'l5_7_title', label: 'Slide Title', defaultValue: 'DISCOVER Round 1: Live Spotlight Showcases' },
    ],
    8: [
      { key: 'l5_8_title', label: 'Slide Title', defaultValue: 'Half-Time Market Stretch & Shoutouts' },
    ],
    9: [
      { key: 'l5_9_title', label: 'Slide Title', defaultValue: 'DISCOVER Round 2: Showcase & Gallery Walk' },
    ],
    10: [
      { key: 'l5_10_title', label: 'Slide Title', defaultValue: 'Constructive Praise Share & Superlatives Vote' },
    ],
    11: [
      { key: 'l5_11_title', label: 'Slide Title', defaultValue: 'BIG CHALLENGE: My 5-Lesson Unit Reflection' },
    ],
    12: [
      { key: 'l5_12_title', label: 'Slide Title', defaultValue: 'Time Capsule Sharing Circle' },
    ],
    13: [
      { key: 'l5_13_title', label: 'Slide Title', defaultValue: 'Class Points Finale & Future Citizen Awards!' },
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
