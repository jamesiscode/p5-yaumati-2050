import { LessonId, WorksheetId } from '../../shell/types';

export type AnswerValue = string | boolean | string[];
export type WorksheetAnswers = Record<string, AnswerValue>;

export interface WordBankColumn {
  heading: string;
  words: string[];
}

export interface GuidedLineSegment {
  text?: string;
  fieldId?: string;
  placeholder?: string;
  widthClass?: string;
}

export interface GuidedLine {
  id: string;
  segments: GuidedLineSegment[];
}

export interface DiscoverNodeDef {
  id: string;
  label: string;
  clue?: string;
  placeholder: string;
}

export interface BonusField {
  id: string;
  label: string;
  placeholder: string;
  multiline?: boolean;
}

export interface BonusMissionDef {
  title: string;
  subtitle: string;
  estimatedMins: string;
  prompt: string;
  fields: BonusField[];
}

export interface WorksheetDefinition {
  id: WorksheetId;
  lessonId: LessonId;
  lessonNumber: number;
  shortLabel: string;
  paperLabel: string;
  isLandscapePrint: boolean;
  /** Exact 3rd header line shown under "Primary 5 NET Group Worksheet - Page 1" */
  paperUnitTitle: string;
  title: string;
  /** Quadrant 1: SPARK */
  sparkInstruction: string;
  sparkLines: GuidedLine[];
  /** Quadrant 2: DISCOVER */
  discoverMode: 'nodes4' | 'feedback2' | 'canvas';
  discoverInstruction: string;
  discoverNodes?: DiscoverNodeDef[];
  discoverSummaryLine?: GuidedLine;
  /** Quadrant 3: BIG CHALLENGE */
  challengeMode: 'frames' | 'canvas';
  challengeInstruction: string;
  guidedOptionLabel: string;
  challengeOptionLabel: string;
  guidedLines: GuidedLine[];
  challengePrompt: string;
  challengeChecklist: string[];
  ws4Spots?: string[];
  /** Quadrant 4: WORD BANK (Official 2-column lavender table + legacy compatibility) */
  wordBankInstruction: string;
  wordBankTarget: number;
  wordBankPairColumns: [WordBankColumn, WordBankColumn];
  wordBankColumns: WordBankColumn[];
  starLabels: { s5: string; s4: string; s3: string };
  bonus: BonusMissionDef;
  coreFieldIds: string[];
}

export const YAUMATI_WORKSHEETS: Record<WorksheetId, WorksheetDefinition> = {
  // ============================================================================
  // WORKSHEET 1: Roots of Our Neighbourhood (Past Simple & Landmarks)
  // ============================================================================
  ws1: {
    id: 'ws1',
    lessonId: 'l1',
    lessonNumber: 1,
    shortLabel: 'WS 1',
    paperLabel: 'A3 Landscape (2×2)',
    isLandscapePrint: true,
    paperUnitTitle: 'Yaumati 2050: Roots of Our Neighbourhood (1)',
    title: 'Roots of Our Neighbourhood: Yaumati in the Past',
    sparkInstruction:
      'Pick two local places near our school, explain why people use them, and choose one to explore today.',
    sparkLines: [
      {
        id: 'ws1_sp1',
        segments: [
          { text: 'If we visit' },
          { fieldId: 'ws1_spark_1', placeholder: 'the Fruit Market', widthClass: 'w-44' },
          { text: ', we can see' },
          { fieldId: 'ws1_spark_1b', placeholder: 'fresh fruit stalls and brick arches', widthClass: 'w-60' },
          { text: '.' },
        ],
      },
      {
        id: 'ws1_sp2',
        segments: [
          { text: 'If we walk past' },
          { fieldId: 'ws1_spark_2', placeholder: 'Tin Hau Temple', widthClass: 'w-44' },
          { text: ', we can notice' },
          { fieldId: 'ws1_spark_2b', placeholder: 'shaded trees and old stone steps', widthClass: 'w-60' },
          { text: '.' },
        ],
      },
      {
        id: 'ws1_sp3',
        segments: [
          { text: 'For today, we will explore' },
          { fieldId: 'ws1_spark_3', placeholder: 'the 1913 Fruit Market and Tin Hau Temple', widthClass: 'w-72' },
          { text: '.' },
        ],
      },
    ],
    discoverMode: 'nodes4',
    discoverInstruction:
      'Complete the 4 Old Yaumati landmark boxes and finish one Past Simple sentence below.',
    discoverNodes: [
      {
        id: 'ws1_cloze_1',
        label: '1. T _ m _ l e',
        clue: '1876 · fishermen prayed',
        placeholder: 'Temple',
      },
      {
        id: 'ws1_cloze_2',
        label: '2. T _ p _ _ n  S _ _ l _ _ r',
        clue: 'wooden boat families',
        placeholder: 'Typhoon Shelter',
      },
      {
        id: 'ws1_cloze_3',
        label: '3. F _ _ i t  M _ _ k _ t',
        clue: '1913 · red-brick market',
        placeholder: 'Fruit Market',
      },
      {
        id: 'ws1_cloze_4',
        label: '4. S _ _ p h _ _ s _ s',
        clue: 'Tong Lau · 4 storeys',
        placeholder: 'Shophouses',
      },
    ],
    discoverSummaryLine: {
      id: 'ws1_disc_sum',
      segments: [
        { text: 'In the past, Yaumati families lived in' },
        { fieldId: 'ws1_disc_sum_a', placeholder: 'shophouses or wooden boats', widthClass: 'w-48' },
        { text: ', because' },
        { fieldId: 'ws1_disc_sum_b', placeholder: 'they worked hard near the harbour', widthClass: 'w-56' },
        { text: '.' },
      ],
    },
    challengeMode: 'frames',
    challengeInstruction:
      'Describe life in Old Yaumati using Past Simple verbs and express gratitude for our heritage.',
    guidedOptionLabel: 'Guided Track (3–4★): Complete the 3 sentence frames.',
    challengeOptionLabel: 'Challenge Track (5★): Write 3–4 original past sentences.',
    guidedLines: [
      {
        id: 'ws1_g1',
        segments: [
          { text: 'In the past, Yaumati had' },
          { fieldId: 'ws1_c1a', placeholder: 'a busy typhoon shelter', widthClass: 'w-48' },
          { text: 'and' },
          { fieldId: 'ws1_c1b', placeholder: 'traditional shophouses', widthClass: 'w-48' },
          { text: '.' },
        ],
      },
      {
        id: 'ws1_g2',
        segments: [
          { text: 'Many families used to' },
          { fieldId: 'ws1_c2', placeholder: 'fish on wooden boats and trade fresh fruit', widthClass: 'w-64' },
          { text: 'at the' },
          { fieldId: 'ws1_c3', placeholder: 'fruit market', widthClass: 'w-36' },
          { text: '.' },
        ],
      },
      {
        id: 'ws1_g3',
        segments: [
          { text: 'Today, I feel' },
          { fieldId: 'ws1_c4a', placeholder: 'grateful', widthClass: 'w-28' },
          { text: 'for our Yaumati heritage because' },
          { fieldId: 'ws1_c4b', placeholder: 'people were hard-working', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
    ],
    challengePrompt:
      'Write 3–4 Past Simple sentences describing Old Yaumati landmarks, daily work, and why you feel grateful.',
    challengeChecklist: [
      'Used Past Simple (had / were / used to)',
      'Included 3+ Word Bank words',
      'Showed gratitude',
    ],
    wordBankInstruction: 'You can use these words to help you answer today’s worksheet.',
    wordBankTarget: 3,
    wordBankPairColumns: [
      {
        heading: 'Spark & Places',
        words: ['typhoon shelter', 'shophouses', 'fruit market', 'temple', 'harbour', 'traditional'],
      },
      {
        heading: 'Discover & Challenge',
        words: ['lived', 'fished', 'traded', 'used to', 'hard-working', 'grateful'],
      },
    ],
    wordBankColumns: [
      {
        heading: 'Spark & Places',
        words: ['typhoon shelter', 'shophouses', 'fruit market', 'temple', 'harbour', 'traditional'],
      },
      {
        heading: 'Discover & Challenge',
        words: ['lived', 'fished', 'traded', 'used to', 'hard-working', 'grateful'],
      },
    ],
    starLabels: {
      s5: '5★ Used 3+ Word Bank words accurately',
      s4: '4★ Clear Past Simple sentences',
      s3: '3★ Completed with support',
    },
    bonus: {
      title: 'Time-Traveller Postcard from 1955 Yaumati',
      subtitle: 'Early-Finisher Bonus Mission',
      estimatedMins: '4 mins',
      prompt: 'Pretend you travelled back to 1955 Yaumati. Write a short 2-line postcard home.',
      fields: [
        { id: 'ws1_bonus_to', label: 'Dear (Friend / Family):', placeholder: 'Dear Grandma,' },
        {
          id: 'ws1_bonus_msg',
          label: 'What did you see and hear in 1955?',
          placeholder: 'Yesterday I saw wooden boats in the typhoon shelter and fresh fruit stalls...',
          multiline: true,
        },
      ],
    },
    coreFieldIds: [
      'ws1_spark_1',
      'ws1_spark_1b',
      'ws1_spark_2',
      'ws1_spark_3',
      'ws1_cloze_1',
      'ws1_cloze_2',
      'ws1_cloze_3',
      'ws1_cloze_4',
      'ws1_disc_sum_a',
      'ws1_disc_sum_b',
    ],
  },

  // ============================================================================
  // WORKSHEET 2: Yaumati Then & Now (1960 vs 2026 Contrast & Fairness)
  // ============================================================================
  ws2: {
    id: 'ws2',
    lessonId: 'l2',
    lessonNumber: 2,
    shortLabel: 'WS 2',
    paperLabel: 'A3 Landscape (2×2)',
    isLandscapePrint: true,
    paperUnitTitle: 'Yaumati 2050: Yaumati Then & Now (2)',
    title: 'Yaumati Then & Now: Comparing 1960 and 2026',
    sparkInstruction:
      'Pick two street observations around our school today, explain their impact, and select one problem to fix.',
    sparkLines: [
      {
        id: 'ws2_sp1',
        segments: [
          { text: 'One good thing today is' },
          { fieldId: 'ws2_spark_1', placeholder: 'the fast MTR station', widthClass: 'w-48' },
          { text: ', because' },
          { fieldId: 'ws2_spark_1b', placeholder: 'families travel quickly and safely', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws2_sp2',
        segments: [
          { text: 'If we solve the problem of' },
          { fieldId: 'ws2_spark_2', placeholder: 'narrow blocked pavements', widthClass: 'w-48' },
          { text: ', then' },
          { fieldId: 'ws2_spark_2b', placeholder: 'elderly neighbours will walk easily', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws2_sp3',
        segments: [
          { text: 'For today, we will examine the problem of' },
          { fieldId: 'ws2_spark_3', placeholder: 'heavy traffic and steep stairs near shops', widthClass: 'w-64' },
          { text: '.' },
        ],
      },
    ],
    discoverMode: 'nodes4',
    discoverInstruction:
      'Compare 3 changes between 1960 and today in the boxes, then select the biggest change.',
    discoverNodes: [
      {
        id: 'ws2_cmp_1n',
        label: 'Transport (Now)',
        clue: '1960: boats & carts →',
        placeholder: 'MTR & buses',
      },
      {
        id: 'ws2_cmp_2n',
        label: 'Buildings (Now)',
        clue: '1960: shophouses →',
        placeholder: 'tall glass towers',
      },
      {
        id: 'ws2_cmp_3n',
        label: 'Streets (Now)',
        clue: '1960: quiet stalls →',
        placeholder: 'bright & noisy traffic',
      },
      {
        id: 'ws2_fair_1',
        label: 'Fairness Check',
        clue: 'Blocked boxes/stairs',
        placeholder: 'Needs Improvement',
      },
    ],
    discoverSummaryLine: {
      id: 'ws2_disc_sum',
      segments: [
        { text: 'We noticed that' },
        { fieldId: 'ws2_disc_sum_a', placeholder: 'transport and tall buildings', widthClass: 'w-48' },
        { text: 'changed most, because' },
        { fieldId: 'ws2_disc_sum_b', placeholder: 'the city is faster but more crowded', widthClass: 'w-56' },
        { text: '.' },
      ],
    },
    challengeMode: 'frames',
    challengeInstruction:
      'Compare Yaumati in 1960 and 2026 using "However," and ", so" to explain who needs help.',
    guidedOptionLabel: 'Guided Track (3–4★): Complete the 3 contrast frames.',
    challengeOptionLabel: 'Challenge Track (5★): Write 3–4 original contrast sentences.',
    guidedLines: [
      {
        id: 'ws2_g1',
        segments: [
          { text: 'In the past, there were' },
          { fieldId: 'ws2_c1a', placeholder: 'low shophouses', widthClass: 'w-44' },
          { text: ', but now there are' },
          { fieldId: 'ws2_c1b', placeholder: 'modern towers and an MTR station', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws2_g2',
        segments: [
          { text: 'Yaumati today is' },
          { fieldId: 'ws2_c2', placeholder: 'convenient', widthClass: 'w-32' },
          { text: '. However,' },
          { fieldId: 'ws2_c3', placeholder: 'heavy traffic and narrow pavements', widthClass: 'w-60' },
          { text: 'still cause problems.' },
        ],
      },
      {
        id: 'ws2_g3',
        segments: [
          { text: 'This makes walking unfair for' },
          { fieldId: 'ws2_c4', placeholder: 'elderly neighbours and wheelchair users', widthClass: 'w-64' },
          { text: ', so we must improve it.' },
        ],
      },
    ],
    challengePrompt:
      'Compare Yaumati in 1960 and 2026 using "was/were" vs "is/are", "However,", and explain who needs safer streets.',
    challengeChecklist: [
      'Used Past vs. Present contrast',
      'Used "However," & ", so"',
      'Included 3+ Word Bank words',
    ],
    wordBankInstruction: 'You can use these words to help you answer today’s worksheet.',
    wordBankTarget: 3,
    wordBankPairColumns: [
      {
        heading: 'Spark & Contrast',
        words: ['in the past', 'now', 'modern', 'convenient', 'MTR station', 'safer'],
      },
      {
        heading: 'Discover & Challenge',
        words: ['heavy traffic', 'narrow pavement', 'steep stairs', 'elderly neighbours', 'fair', 'improve'],
      },
    ],
    wordBankColumns: [
      {
        heading: 'Spark & Contrast',
        words: ['in the past', 'now', 'modern', 'convenient', 'MTR station', 'safer'],
      },
      {
        heading: 'Discover & Challenge',
        words: ['heavy traffic', 'narrow pavement', 'steep stairs', 'elderly neighbours', 'fair', 'improve'],
      },
    ],
    starLabels: {
      s5: '5★ Used contrast linkers & 3+ Word Bank words',
      s4: '4★ Accurate was/were vs is/are contrast',
      s3: '3★ Completed with partner/teacher support',
    },
    bonus: {
      title: 'Junior Street Inspector Ticket',
      subtitle: 'Early-Finisher Bonus Mission',
      estimatedMins: '4 mins',
      prompt: 'Inspect one real street corner near YCPS and write a Before → After improvement.',
      fields: [
        {
          id: 'ws2_bonus_spot',
          label: 'Street / Spot Name:',
          placeholder: 'e.g. Footbridge near Waterloo Road',
        },
        {
          id: 'ws2_bonus_fix',
          label: 'Before → After Upgrade:',
          placeholder: 'Before: Steep stairs. After: Add a street lift for elderly residents.',
          multiline: true,
        },
      ],
    },
    coreFieldIds: [
      'ws2_spark_1',
      'ws2_spark_2',
      'ws2_spark_3',
      'ws2_cmp_1n',
      'ws2_cmp_2n',
      'ws2_cmp_3n',
      'ws2_fair_1',
      'ws2_disc_sum_a',
      'ws2_disc_sum_b',
    ],
  },

  // ============================================================================
  // WORKSHEET 3: Caring for Our Neighbours (Modals should / can + Empathy)
  // ============================================================================
  ws3: {
    id: 'ws3',
    lessonId: 'l3',
    lessonNumber: 3,
    shortLabel: 'WS 3',
    paperLabel: 'A3 Landscape (2×2)',
    isLandscapePrint: true,
    paperUnitTitle: 'Yaumati 2050: Caring for Our Neighbours (3)',
    title: 'Caring for Our Neighbours in Yaumati',
    sparkInstruction:
      'Pick two groups of Yaumati neighbours, explain how helping them makes a difference, and choose one group to focus on today.',
    sparkLines: [
      {
        id: 'ws3_sp1',
        segments: [
          { text: 'If we help' },
          { fieldId: 'ws3_spark_1', placeholder: 'elderly residents', widthClass: 'w-44' },
          { text: 'cross the road, then' },
          { fieldId: 'ws3_spark_1b', placeholder: 'they will walk safely and happily', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws3_sp2',
        segments: [
          { text: 'If we support' },
          { fieldId: 'ws3_spark_2', placeholder: 'market workers', widthClass: 'w-44' },
          { text: 'with shade, then' },
          { fieldId: 'ws3_spark_2b', placeholder: 'they will stay cool on hot days', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws3_sp3',
        segments: [
          { text: 'For today, we will care especially for' },
          { fieldId: 'ws3_spark_3', placeholder: 'elderly neighbours and wheelchair users', widthClass: 'w-64' },
          { text: '.' },
        ],
      },
    ],
    discoverMode: 'nodes4',
    discoverInstruction:
      'Brainstorm caring solutions for Grandma Chan, Uncle Lee, and Mei-Ling, then select one key action.',
    discoverNodes: [
      {
        id: 'ws3_v1',
        label: 'Grandma Chan (82)',
        clue: 'Blocked sidewalks',
        placeholder: 'keep pavements clear',
      },
      {
        id: 'ws3_v2',
        label: 'Uncle Lee (60)',
        clue: 'Hot market crates',
        placeholder: 'plant shaded trees',
      },
      {
        id: 'ws3_v3',
        label: 'Mei-Ling (P5)',
        clue: 'Fast morning vans',
        placeholder: 'slow down at crossing',
      },
      {
        id: 'ws3_v4',
        label: 'YCPS Action',
        clue: 'Student kindness',
        placeholder: 'greet & hold doors',
      },
    ],
    discoverSummaryLine: {
      id: 'ws3_disc_sum',
      segments: [
        { text: 'We have chosen to' },
        { fieldId: 'ws3_disc_sum_a', placeholder: 'keep sidewalks clear and add benches', widthClass: 'w-52' },
        { text: ', because' },
        { fieldId: 'ws3_disc_sum_b', placeholder: 'elderly neighbours deserve safe paths', widthClass: 'w-56' },
        { text: '.' },
      ],
    },
    challengeMode: 'frames',
    challengeInstruction:
      'Write our Community Care Pledge using "should" / "can" + bare verbs and "so that".',
    guidedOptionLabel: 'Guided Track (3–4★): Complete the 3 Care Pledge frames.',
    challengeOptionLabel: 'Challenge Track (5★): Write a 3–4 sentence Community Care Pledge.',
    guidedLines: [
      {
        id: 'ws3_g1',
        segments: [
          { text: 'In Yaumati, we care about' },
          { fieldId: 'ws3_c1a', placeholder: 'elderly residents', widthClass: 'w-44' },
          { text: 'and' },
          { fieldId: 'ws3_c1b', placeholder: 'wheelchair users', widthClass: 'w-44' },
          { text: '.' },
        ],
      },
      {
        id: 'ws3_g2',
        segments: [
          { text: 'To help them, neighbours should' },
          { fieldId: 'ws3_c3', placeholder: 'keep walkways clear and slow down near school', widthClass: 'w-64' },
          { text: 'so that' },
          { fieldId: 'ws3_c2', placeholder: 'everyone moves safely', widthClass: 'w-44' },
          { text: '.' },
        ],
      },
      {
        id: 'ws3_g3',
        segments: [
          { text: 'Together, we can build a' },
          { fieldId: 'ws3_c4', placeholder: 'safe, kind, and welcoming', widthClass: 'w-52' },
          { text: 'community with empathy and respect.' },
        ],
      },
    ],
    challengePrompt:
      'Write a 3–4 sentence Community Care Pledge using "should / can + base verb" and "so that" to show empathy and kindness.',
    challengeChecklist: [
      'Used should / can + base verb',
      'Used "so that" reason clause',
      'Included 3+ Word Bank words',
    ],
    wordBankInstruction: 'You can use these words to help you answer today’s worksheet.',
    wordBankTarget: 3,
    wordBankPairColumns: [
      {
        heading: 'Spark & Neighbours',
        words: ['elderly residents', 'wheelchair users', 'shopkeepers', 'students', 'safer', 'helps'],
      },
      {
        heading: 'Discover & Challenge',
        words: ['keep clear', 'slow down', 'shaded', 'empathy', 'welcoming', 'respect'],
      },
    ],
    wordBankColumns: [
      {
        heading: 'Spark & Neighbours',
        words: ['elderly residents', 'wheelchair users', 'shopkeepers', 'students', 'safer', 'helps'],
      },
      {
        heading: 'Discover & Challenge',
        words: ['keep clear', 'slow down', 'shaded', 'empathy', 'welcoming', 'respect'],
      },
    ],
    starLabels: {
      s5: '5★ Used modal verbs accurately + 3+ Word Bank words',
      s4: '4★ Clear caring sentences with should/can',
      s3: '3★ Completed with guided support',
    },
    bonus: {
      title: 'Kindness Hero Mini-Dialogue',
      subtitle: 'Early-Finisher Bonus Mission',
      estimatedMins: '4 mins',
      prompt: 'Write a polite 3-line conversation helping a Yaumati neighbour.',
      fields: [
        { id: 'ws3_bonus_line1', label: 'Student:', placeholder: 'Excuse me, Grandma Chan! May I help you carry your bag?' },
        { id: 'ws3_bonus_line2', label: 'Neighbour:', placeholder: 'Oh, thank you! You are very kind.' },
        { id: 'ws3_bonus_line3', label: 'Student:', placeholder: 'You are welcome! Have a safe walk home.' },
      ],
    },
    coreFieldIds: [
      'ws3_spark_1',
      'ws3_spark_2',
      'ws3_spark_3',
      'ws3_v1',
      'ws3_v2',
      'ws3_v3',
      'ws3_v4',
      'ws3_disc_sum_a',
      'ws3_disc_sum_b',
    ],
  },

  // ============================================================================
  // WORKSHEET 4: Yaumati 2050 Blueprint (Matches PDF #4 1-to-1 Layout!)
  // ============================================================================
  ws4: {
    id: 'ws4',
    lessonId: 'l4',
    lessonNumber: 4,
    shortLabel: 'WS 4',
    paperLabel: 'A3 Landscape (2×2)',
    isLandscapePrint: true,
    paperUnitTitle: 'Yaumati 2050: Yaumati 2050 Blueprint (4)',
    title: 'Yaumati 2050 Blueprint: Eco, Caring & Heritage Design',
    sparkInstruction:
      'Pick two Yaumati problems, explain the impact of solving them, and select one spot to redesign for 2050.',
    sparkLines: [
      {
        id: 'ws4_sp1',
        segments: [
          { text: 'If we solve the problem of' },
          { fieldId: 'ws4_spark_1', placeholder: 'hot crowded streets', widthClass: 'w-48' },
          { text: ', then' },
          { fieldId: 'ws4_spark_1b', placeholder: 'Yaumati will stay cool and green', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws4_sp2',
        segments: [
          { text: 'If we solve the problem of' },
          { fieldId: 'ws4_spark_2', placeholder: 'steep footbridge stairs', widthClass: 'w-48' },
          { text: ', then' },
          { fieldId: 'ws4_spark_2b', placeholder: 'elderly neighbours will travel safely', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws4_sp3',
        segments: [
          { text: 'For today, we will solve the problem at' },
          { fieldId: 'ws4_spark_3', placeholder: 'the 1913 Fruit Market and Temple Street', widthClass: 'w-64' },
          { text: '.' },
        ],
      },
    ],
    discoverMode: 'nodes4',
    discoverInstruction:
      'Brainstorm at least three 2050 upgrades (Eco, Caring, Heritage) and then select one design.',
    discoverNodes: [
      {
        id: 'ws4_cond_1_if',
        label: '1. Eco Idea',
        clue: 'Green tech',
        placeholder: 'solar rooftop garden',
      },
      {
        id: 'ws4_cond_2_if',
        label: '2. Caring Idea',
        clue: 'For elders & kids',
        placeholder: 'wide ramp & street lift',
      },
      {
        id: 'ws4_cond_3_if',
        label: '3. Heritage Idea',
        clue: 'Keep roots',
        placeholder: '1913 brick mini museum',
      },
      {
        id: 'ws4_spot',
        label: 'Target Spot',
        clue: 'Where in YMT?',
        placeholder: 'Fruit Market',
      },
    ],
    discoverSummaryLine: {
      id: 'ws4_disc_sum',
      segments: [
        { text: 'We have chosen to create a' },
        { fieldId: 'ws4_c2b', placeholder: 'solar rooftop garden & accessible heritage hub', widthClass: 'w-52' },
        { text: ', because' },
        { fieldId: 'ws4_c3b', placeholder: 'it will cool the street and help elderly neighbours', widthClass: 'w-56' },
        { text: '.' },
      ],
    },
    challengeMode: 'canvas',
    challengeInstruction:
      'Design your Yaumati 2050 solution and label its different parts.',
    ws4Spots: ['Temple Street', 'Fruit Market', 'Outside Our School', 'Yau Ma Tei Park'],
    guidedOptionLabel: 'Blueprint Mode: Stamp, draw, and label Eco, Caring & Heritage parts.',
    challengeOptionLabel: 'Challenge Pitch Mode (5★): Add your full 2050 Mayor pitch script.',
    guidedLines: [
      {
        id: 'ws4_g1',
        segments: [
          { text: 'In 2050, Yaumati will be' },
          { fieldId: 'ws4_c1a', placeholder: 'eco-friendly', widthClass: 'w-36' },
          { text: 'and' },
          { fieldId: 'ws4_c1b', placeholder: 'inclusive', widthClass: 'w-36' },
          { text: 'near' },
          { fieldId: 'ws4_c2a', placeholder: 'the Fruit Market', widthClass: 'w-44' },
          { text: '.' },
        ],
      },
      {
        id: 'ws4_g2',
        segments: [
          { text: 'This design will help' },
          { fieldId: 'ws4_c3a', placeholder: 'elderly neighbours', widthClass: 'w-44' },
          { text: 'while we protect' },
          { fieldId: 'ws4_c4', placeholder: 'the 1913 brick arches', widthClass: 'w-48' },
          { text: '.' },
        ],
      },
    ],
    challengePrompt:
      'Write a 4-sentence Mayor Pitch using First Conditional ("If we..., then... will...") and future modals (will / could / might).',
    challengeChecklist: [
      'Used First Conditional (If..., then...)',
      'Included Eco + Caring + Heritage',
      'Included 3+ Word Bank words',
    ],
    wordBankInstruction: 'You can use any of these words to help you answer today’s worksheet.',
    wordBankTarget: 3,
    wordBankPairColumns: [
      {
        heading: 'Spark',
        words: ['safer', 'cooler', 'better', 'greener', 'helps', 'accessible'],
      },
      {
        heading: 'Discover',
        words: ['improve', 'solar lights', 'rooftop garden', 'street elevator', 'heritage museum', 'reduce'],
      },
    ],
    wordBankColumns: [
      {
        heading: 'Spark',
        words: ['safer', 'cooler', 'better', 'greener', 'helps', 'accessible'],
      },
      {
        heading: 'Discover',
        words: ['improve', 'solar lights', 'rooftop garden', 'street elevator', 'heritage museum', 'reduce'],
      },
    ],
    starLabels: {
      s5: '5★ Complete labelled blueprint + 3+ Word Bank words',
      s4: '4★ Clear blueprint & First Conditional link',
      s3: '3★ Completed with guided support',
    },
    bonus: {
      title: '2050 Mayor Slogan & Q&A Shield',
      subtitle: 'Early-Finisher Bonus Mission',
      estimatedMins: '4 mins',
      prompt: 'Create a 1-line slogan and prepare one strong Q&A answer for Lesson 5!',
      fields: [
        {
          id: 'ws4_bonus_slogan',
          label: 'Catchy 2050 Slogan:',
          placeholder: 'Green Roofs, Caring Steps: Yaumati 2050!',
        },
        {
          id: 'ws4_bonus_qa',
          label: 'Audience Q&A Answer — "How does this help Grandma Chan?":',
          placeholder: 'Our design adds wide ramps, shaded benches, and a smooth street lift.',
          multiline: true,
        },
      ],
    },
    coreFieldIds: [
      'ws4_spark_1',
      'ws4_spark_2',
      'ws4_spark_3',
      'ws4_cond_1_if',
      'ws4_cond_2_if',
      'ws4_cond_3_if',
      'ws4_spot',
      'ws4_c2b',
      'ws4_c3b',
      'ws4_blueprint_img',
    ],
  },

  // ============================================================================
  // WORKSHEET 5: 2050 Showcase & Final Reflection (Matches PDF #5 Layout!)
  // ============================================================================
  ws5: {
    id: 'ws5',
    lessonId: 'l5',
    lessonNumber: 5,
    shortLabel: 'WS 5',
    paperLabel: 'A3 Landscape (2×2)',
    isLandscapePrint: true,
    paperUnitTitle: 'Yaumati 2050: 2050 Showcase & Gallery Walk (5)',
    title: '2050 Showcase: Final Pitch, Peer Feedback & Reflection',
    sparkInstruction:
      'Review your Lesson 4 Yaumati 2050 design and make at least two final improvements before your pitch.',
    sparkLines: [
      {
        id: 'ws5_sp1',
        segments: [
          { text: 'If we change' },
          { fieldId: 'ws5_spark_1', placeholder: 'our entrance ramp to be wider', widthClass: 'w-52' },
          { text: ', then' },
          { fieldId: 'ws5_spark_1b', placeholder: 'two wheelchairs can pass comfortably', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws5_sp2',
        segments: [
          { text: 'If we change' },
          { fieldId: 'ws5_spark_2', placeholder: 'our signboards to add big labels', widthClass: 'w-52' },
          { text: ', then' },
          { fieldId: 'ws5_spark_2b', placeholder: 'visitors will understand our design fast', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws5_sp3',
        segments: [
          { text: 'If we change' },
          { fieldId: 'ws5_spark_3', placeholder: 'our speaking order with eye contact', widthClass: 'w-52' },
          { text: ', then' },
          { fieldId: 'ws5_spark_3b', placeholder: 'our 60-second pitch will sound confident', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
    ],
    discoverMode: 'feedback2',
    discoverInstruction:
      'Listen to two classmates’ 2050 presentations and capture constructive peer feedback.',
    challengeMode: 'frames',
    challengeInstruction:
      'Write your final 2050 Showcase Reflection connecting Yaumati’s past, present, and future.',
    guidedOptionLabel: 'Guided Track (3–4★): Complete the 3 reflection frames.',
    challengeOptionLabel: 'Challenge Track (5★): Write a 4-sentence Past → Present → Future reflection.',
    guidedLines: [
      {
        id: 'ws5_g1',
        segments: [
          { text: 'We learned that Old Yaumati used to have' },
          { fieldId: 'ws5_r1', placeholder: 'wooden boats and traditional shophouses', widthClass: 'w-60' },
          { text: ', because' },
          { fieldId: 'ws5_r1b', placeholder: 'families worked hard by the harbour', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'ws5_g2',
        segments: [
          { text: 'Today, we can care for neighbours using' },
          { fieldId: 'ws5_r2', placeholder: 'clear pavements, kind words, and shaded seats', widthClass: 'w-64' },
          { text: '.' },
        ],
      },
      {
        id: 'ws5_g3',
        segments: [
          { text: 'Our favourite 2050 idea is' },
          { fieldId: 'ws5_r3', placeholder: 'the solar rooftop garden', widthClass: 'w-44' },
          { text: 'because' },
          { fieldId: 'ws5_r3b', placeholder: 'it protects heritage and keeps streets cool', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
    ],
    challengePrompt:
      'Reflect across all 5 lessons: what Yaumati was like, how we show empathy today, and your proudest 2050 idea.',
    challengeChecklist: [
      'Connected Past + Present + 2050',
      'Explained why with "because"',
      'Included 3+ Word Bank words',
    ],
    wordBankInstruction: 'You can use these words to help you answer the worksheet.',
    wordBankTarget: 3,
    wordBankPairColumns: [
      {
        heading: 'Spark',
        words: ['improve', 'increase', 'reduce', 'prevent', 'develop', 'solve'],
      },
      {
        heading: 'Big Challenge',
        words: ['heritage', 'grateful', 'empathy', 'inclusive', 'eco-friendly', 'proud'],
      },
    ],
    wordBankColumns: [
      {
        heading: 'Spark',
        words: ['improve', 'increase', 'reduce', 'prevent', 'develop', 'solve'],
      },
      {
        heading: 'Big Challenge',
        words: ['heritage', 'grateful', 'empathy', 'inclusive', 'eco-friendly', 'proud'],
      },
    ],
    starLabels: {
      s5: '5★ Used Past/Present/Future + 3+ Word Bank words',
      s4: '4★ Clear peer feedback & reflection',
      s3: '3★ Completed with guided support',
    },
    bonus: {
      title: 'My 2050 Time Capsule Letter',
      subtitle: 'Early-Finisher Bonus Mission',
      estimatedMins: '4 mins',
      prompt: 'In 2050 you will be ~35 years old! Write one memory to preserve and one kindness promise.',
      fields: [
        {
          id: 'ws5_bonus_keep',
          label: 'One Yaumati treasure I hope NEVER disappears:',
          placeholder: 'I hope Tin Hau Temple, banyan trees, and friendly neighbours stay forever.',
          multiline: true,
        },
        {
          id: 'ws5_bonus_promise',
          label: 'My Future Citizen Promise starting today:',
          placeholder: 'I promise to care for elderly neighbours and keep our neighbourhood clean.',
          multiline: true,
        },
      ],
    },
    coreFieldIds: [
      'ws5_spark_1',
      'ws5_spark_1b',
      'ws5_spark_2',
      'ws5_spark_2b',
      'ws5_fb1_who',
      'ws5_fb1_idea',
      'ws5_fb1_help',
      'ws5_fb2_who',
      'ws5_fb2_idea',
      'ws5_fb2_help',
    ],
  },
};

export const WORKSHEET_SAMPLE_ANSWERS: Record<WorksheetId, WorksheetAnswers> = {
  ws1: {
    ws1_meta_classno: '12',
    ws1_meta_group: 'Group A',
    ws1_spark_1: 'the Yau Ma Tei Fruit Market',
    ws1_spark_1b: 'historic red-brick walls and fresh fruit crates',
    ws1_spark_2: 'Tin Hau Temple',
    ws1_spark_2b: 'banyan trees and traditional lanterns',
    ws1_spark_3: 'the 1913 Fruit Market and Typhoon Shelter',
    ws1_cloze_1: 'Temple',
    ws1_cloze_2: 'Typhoon Shelter',
    ws1_cloze_3: 'Fruit Market',
    ws1_cloze_4: 'Shophouses',
    ws1_disc_sum_a: 'wooden boats and traditional shophouses',
    ws1_disc_sum_b: 'many families fished and traded near the harbour',
    ws1_c1a: 'a typhoon shelter',
    ws1_c1b: 'traditional shophouses',
    ws1_c2: 'fish on wooden junks and trade fresh fruit',
    ws1_c3: 'fruit market',
    ws1_c4a: 'grateful',
    ws1_c4b: 'past families were hard-working and built our neighbourhood',
    ws1_challenge_free:
      'In the past, Yaumati had a busy typhoon shelter and traditional shophouses. Families used to live on wooden boats, pray at Tin Hau Temple, and trade fruit at the 1913 Fruit Market. People were very hard-working, so today I feel grateful for our Yaumati heritage.',
    ws1_stars: '5',
    ws1_bonus_to: 'Dear Mum and Dad,',
    ws1_bonus_msg:
      'Greetings from 1955 Yaumati! Wooden boats are sailing across the harbour and traders are stacking sweet mangoes at the red-brick Fruit Market.',
  },
  ws2: {
    ws2_meta_classno: '8',
    ws2_meta_group: 'Group B',
    ws2_spark_1: 'the fast MTR station',
    ws2_spark_1b: 'neighbours can travel quickly across Hong Kong',
    ws2_spark_2: 'cardboard boxes blocking narrow pavements',
    ws2_spark_2b: 'elderly neighbours will walk safely without tripping',
    ws2_spark_3: 'narrow pavements and steep footbridge stairs',
    ws2_cmp_1n: 'MTR & electric buses',
    ws2_cmp_2n: 'tall modern towers',
    ws2_cmp_3n: 'bright & heavy traffic',
    ws2_fair_1: 'Needs Improvement',
    ws2_disc_sum_a: 'transport and tall buildings',
    ws2_disc_sum_b: 'modern towers replaced shophouses and streets became busier',
    ws2_c1a: 'low shophouses and wooden junks',
    ws2_c1b: 'modern towers and an MTR station',
    ws2_c2: 'convenient',
    ws2_c3: 'heavy traffic and narrow pavements with steep stairs',
    ws2_c4: 'elderly neighbours and wheelchair users',
    ws2_challenge_free:
      'In the past, there were low shophouses and wooden boats in Yaumati, but now there are tall modern buildings and a convenient MTR station. However, heavy traffic and narrow pavements with steep stairs still cause trouble. This makes walking unfair for elderly neighbours, so we should improve street safety.',
    ws2_stars: '5',
    ws2_bonus_spot: 'Footbridge near Waterloo Road',
    ws2_bonus_fix:
      'Before: Steep stairs tire out grandparents carrying trolleys. After: Add a covered street elevator and non-slip tactile paving.',
  },
  ws3: {
    ws3_meta_classno: '15',
    ws3_meta_group: 'Group C',
    ws3_spark_1: 'elderly residents',
    ws3_spark_1b: 'they will cross busy streets safely',
    ws3_spark_2: 'fruit market workers',
    ws3_spark_2b: 'they will rest comfortably in cool shade',
    ws3_spark_3: 'elderly neighbours and wheelchair users',
    ws3_v1: 'keep pavements clear indoors',
    ws3_v2: 'plant shaded trees & benches',
    ws3_v3: 'slow down at zebra crossings',
    ws3_v4: 'greet neighbours & hold doors',
    ws3_disc_sum_a: 'keep walkways clear and add shaded rest benches',
    ws3_disc_sum_b: 'elderly residents and wheelchair users deserve safe, welcoming streets',
    ws3_c1a: 'elderly residents',
    ws3_c1b: 'wheelchair users and students',
    ws3_c3: 'keep pavements clear and slow down near our school',
    ws3_c2: 'everyone can walk safely in cool shade',
    ws3_c4: 'safe, kind, and welcoming',
    ws3_challenge_free:
      'In Yaumati, we care about elderly residents, wheelchair users, and market workers. Shopkeepers should keep narrow pavements clear, drivers should slow down near our school, and students can plant shaded trees so that everyone walks safely. Showing empathy and respect makes our neighbourhood welcoming.',
    ws3_stars: '5',
    ws3_bonus_line1: 'Excuse me, Grandma Chan! May I help you carry your groceries past those boxes?',
    ws3_bonus_line2: 'Oh, thank you! You students from YCPS always show such kindness.',
    ws3_bonus_line3: 'You are welcome! We want everyone in Yaumati to feel safe and cared for.',
  },
  ws4: {
    ws4_meta_classno: '4',
    ws4_meta_group: 'Group D',
    ws4_spark_1: 'baking hot streets without shade',
    ws4_spark_1b: 'markets and schools will feel cooler and greener',
    ws4_spark_2: 'steep stairs with no ramps',
    ws4_spark_2b: 'elderly neighbours and wheelchairs will travel safely',
    ws4_spark_3: 'the 1913 Yau Ma Tei Fruit Market',
    ws4_cond_1_if: 'solar rooftop garden & trees',
    ws4_cond_2_if: 'wide ramps & street elevator',
    ws4_cond_3_if: '1913 brick heritage museum',
    ws4_spot: 'Fruit Market',
    ws4_c2b: 'solar rooftop garden, wide ramps, and 1913 heritage hub',
    ws4_c3b: 'it reduces heat and helps elderly neighbours while protecting our history',
    ws4_c1a: 'eco-friendly',
    ws4_c1b: 'inclusive',
    ws4_c2a: 'the 1913 Fruit Market',
    ws4_c3a: 'elderly neighbours and families',
    ws4_c4: 'the red-brick arches and community stories',
    ws4_challenge_free:
      'Good morning! In 2050, our design for the Fruit Market will be greener and safer for everyone. If we add solar lights and a rooftop garden, it will reduce summer heat. If we build wide ramps and a street elevator, elderly neighbours could shop comfortably while children visit our heritage museum.',
    ws4_stars: '5',
    ws4_bonus_slogan: 'Green Roofs, Caring Steps: Yaumati 2050!',
    ws4_bonus_qa:
      'Our blueprint includes wide non-slip ramps, shaded misting benches, and a smooth street elevator right beside the 1913 brick arches.',
  },
  ws5: {
    ws5_meta_classno: '21',
    ws5_meta_group: 'Group A',
    ws5_spark_1: 'our pedestrian ramp to be wider',
    ws5_spark_1b: 'two wheelchairs and strollers can pass safely',
    ws5_spark_2: 'our blueprint labels to use bright icons',
    ws5_spark_2b: 'everyone will spot the solar lights and lift immediately',
    ws5_spark_3: 'our team ending with our 2050 slogan',
    ws5_spark_3b: 'the audience will remember our caring message',
    ws5_fb1_who: 'Group B (Eco-Temple)',
    ws5_fb1_idea: 'shaded vertical forests and solar lanterns along Temple Street',
    ws5_fb1_help: 'elderly neighbours rest comfortably during hot evenings',
    ws5_fb2_who: 'Group D (Safe School Zone)',
    ws5_fb2_idea: 'a car-free green garden crossing right outside YCPS',
    ws5_fb2_help: 'students walk to school safely and breathe cleaner air',
    ws5_r1: 'wooden boats, Tin Hau Temple, and the 1913 Fruit Market',
    ws5_r1b: 'hard-working families built our welcoming neighbourhood',
    ws5_r2: 'clear wide pavements, kindness, and empathy',
    ws5_r3: 'the Fruit Market Rooftop Garden & Lift',
    ws5_r3b: 'it is eco-friendly, inclusive, and keeps us proud of our heritage',
    ws5_challenge_free:
      'Over these lessons, I learned how hard-working families shaped Old Yaumati, which makes me feel truly grateful for our heritage. Today we must solve blocked pavements with empathy and respect. Listening to our classmates’ 2050 ideas made me proud of how eco-friendly and inclusive our community can become!',
    ws5_stars: '5',
    ws5_bonus_keep: 'I hope Tin Hau Temple, old banyan trees, and friendly neighbours never disappear.',
    ws5_bonus_promise:
      'I promise to greet elders kindly, help keep our streets clear, and care for our shared Yaumati environment.',
  },
};

/**
 * Counts how many words from the worksheet's Word Bank appear anywhere in the student's text answers
 * OR were manually ticked in `wsX_wb_manual`.
 */
export function getDetectedWordBankMatches(
  ws: WorksheetDefinition,
  answers: WorksheetAnswers,
): Set<string> {
  const matched = new Set<string>();
  const manualKey = `${ws.id}_wb_manual`;
  const manualList = answers[manualKey];
  if (Array.isArray(manualList)) {
    manualList.forEach((w) => matched.add(w.toLowerCase()));
  }

  const combinedText = Object.entries(answers)
    .filter(
      ([k, v]) =>
        typeof v === 'string' &&
        !v.startsWith('data:image') &&
        !k.endsWith('_stars') &&
        !k.startsWith(`${ws.id}_meta_`),
    )
    .map(([, v]) => (v as string).toLowerCase())
    .join(' ');

  ws.wordBankPairColumns.forEach((col) => {
    col.words.forEach((word) => {
      const normalized = word.toLowerCase();
      if (combinedText.includes(normalized)) {
        matched.add(normalized);
      }
    });
  });

  return matched;
}

/**
 * Computes worksheet core completion percentage (0–100) respecting Guided vs. Challenge track.
 */
export function calculateWorksheetProgress(
  ws: WorksheetDefinition,
  answers: WorksheetAnswers,
  track: 'guided' | 'challenge',
): number {
  const required: string[] = [...ws.coreFieldIds];

  if (ws.challengeMode === 'frames') {
    if (track === 'guided') {
      ws.guidedLines.forEach((line) => {
        line.segments.forEach((seg) => {
          if (seg.fieldId) required.push(seg.fieldId);
        });
      });
    } else {
      required.push(`${ws.id}_challenge_free`);
    }
  } else if (track === 'challenge') {
    required.push(`${ws.id}_challenge_free`);
  }

  if (required.length === 0) return 0;

  let filled = 0;
  required.forEach((id) => {
    const val = answers[id];
    if (typeof val === 'boolean' && val) {
      filled += 1;
    } else if (typeof val === 'string' && val.trim().length > 0) {
      filled += 1;
    }
  });

  return Math.round((filled / required.length) * 100);
}
