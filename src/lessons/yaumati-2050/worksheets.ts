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

export interface ClozeItem {
  id: string;
  masked: string;
  prefix?: string;
  hint: string;
  answer: string;
}

export interface TrueFalseItem {
  id: string;
  statement: string;
  correct: 'True' | 'False';
}

export interface FairnessAuditItem {
  id: string;
  scene: string;
  correct: 'Fair & Safe' | 'Needs Improvement';
}

export interface NeighbourVoiceRow {
  id: string;
  name: string;
  role: string;
  problem: string;
  starter: string;
  placeholder: string;
}

export interface ComparisonRow {
  topic: string;
  pastId: string;
  pastPrefix: string;
  pastPlaceholder: string;
  presentId: string;
  presentPrefix: string;
  presentPlaceholder: string;
}

export interface ConditionalUpgrade {
  id: string;
  label: string;
  ifPrefix: string;
  ifFieldId: string;
  ifPlaceholder: string;
  thenFieldId: string;
  thenPlaceholder: string;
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
  isLandscapePrint?: boolean;
  headerBadge: string;
  title: string;
  sparkTitle: string;
  sparkInstruction: string;
  discoverTitle: string;
  wordBankTitle: string;
  wordBankTarget: number;
  wordBankColumns: WordBankColumn[];
  challengeTitle: string;
  guidedOptionLabel: string;
  challengeOptionLabel: string;
  guidedLines: GuidedLine[];
  challengePrompt: string;
  challengeChecklist: string[];
  starLabels: { s5: string; s4: string; s3: string };
  bonus: BonusMissionDef;
  // Lesson-specific discover payloads
  ws1Cloze?: ClozeItem[];
  ws1TrueFalse?: TrueFalseItem[];
  ws2Comparison?: ComparisonRow[];
  ws2Fairness?: FairnessAuditItem[];
  ws3Voices?: NeighbourVoiceRow[];
  ws4Spots?: string[];
  ws4Conditionals?: ConditionalUpgrade[];
  ws5Checklist?: { id: string; bold: string; rest: string }[];
  // Required field IDs used to calculate core progress percentage
  coreFieldIds: string[];
}

export const YAUMATI_WORKSHEETS: Record<WorksheetId, WorksheetDefinition> = {
  ws1: {
    id: 'ws1',
    lessonId: 'l1',
    lessonNumber: 1,
    shortLabel: 'WS 1',
    paperLabel: 'A4 Portrait',
    headerBadge: 'Lesson 1 of 5 · Past Tense & Heritage',
    title: 'Roots of Our Neighbourhood: Yaumati in the Past',
    sparkTitle: '1. SPARK — 3 Places on My Way to School',
    sparkInstruction: 'Write the name of 3 local places you see on your way to school, and optionally tap Sketch to draw a quick icon.',
    discoverTitle: '2. DISCOVER — Famous Places & Life in Old Yaumati',
    wordBankTitle: '3. WORD BANK (Use or tick at least 3 words below!)',
    wordBankTarget: 3,
    wordBankColumns: [
      {
        heading: 'Historical Places',
        words: ['typhoon shelter', 'shophouses', 'fruit market', 'temple'],
      },
      {
        heading: 'Past Actions',
        words: ['lived', 'fished', 'traded', 'used to'],
      },
      {
        heading: 'Describing & Values',
        words: ['traditional', 'crowded', 'hard-working', 'grateful', 'heritage'],
      },
    ],
    challengeTitle: '4. BIG CHALLENGE — Life in Old Yaumati',
    guidedOptionLabel: 'Option 1 (Guided · 3–4★): Fill in the sentence frames.',
    challengeOptionLabel: 'Option 2 (Challenge · 5★): Write 3–4 original past-tense sentences.',
    guidedLines: [
      {
        id: 'g1',
        segments: [
          { text: 'In the past, Yaumati had' },
          { fieldId: 'ws1_c1a', placeholder: 'e.g. a typhoon shelter', widthClass: 'w-48' },
          { text: 'and' },
          { fieldId: 'ws1_c1b', placeholder: 'e.g. traditional shophouses', widthClass: 'w-48' },
          { text: '.' },
        ],
      },
      {
        id: 'g2',
        segments: [
          { text: 'Many people used to' },
          { fieldId: 'ws1_c2', placeholder: 'e.g. live on wooden boats and trade fresh fruit', widthClass: 'flex-1 min-w-[240px]' },
          { text: '.' },
        ],
      },
      {
        id: 'g3',
        segments: [
          { text: 'Life in old Yaumati was' },
          { fieldId: 'ws1_c3', placeholder: 'e.g. crowded and simple', widthClass: 'w-52' },
          { text: ', and people worked very hard.' },
        ],
      },
      {
        id: 'g4',
        segments: [
          { text: 'Today, I feel' },
          { fieldId: 'ws1_c4a', placeholder: 'e.g. grateful', widthClass: 'w-36' },
          { text: "for our neighbourhood's history because" },
          { fieldId: 'ws1_c4b', placeholder: 'e.g. our elders built a strong community', widthClass: 'flex-1 min-w-[220px]' },
          { text: '.' },
        ],
      },
    ],
    challengePrompt:
      'Write a short 3–4 sentence paragraph describing life in Old Yaumati. Use Simple Past Tense or "used to", include at least 3 Word Bank words, and finish with a grateful reflection on our heritage.',
    challengeChecklist: [
      'Used Simple Past Tense (lived, fished, traded) or "used to"',
      'Included at least 3 words from the Word Bank',
      'Explained why we feel grateful for Yaumati heritage',
    ],
    starLabels: {
      s5: '5 Stars (3+ Word Bank words)',
      s4: '4 Stars (1–2 words)',
      s3: '3 Stars (Guided)',
    },
    ws1Cloze: [
      {
        id: 'ws1_cloze_1',
        masked: 'T _ m _ l e',
        prefix: 'Tin Hau',
        hint: 'where fishermen prayed for safe weather',
        answer: 'Temple',
      },
      {
        id: 'ws1_cloze_2',
        masked: 'T _ p h _ _ n  S _ _ l t _ r',
        hint: 'where boat families lived on wooden junks',
        answer: 'Typhoon Shelter',
      },
      {
        id: 'ws1_cloze_3',
        masked: 'F _ _ i t  M _ _ k _ t',
        hint: 'historic brick wholesale market built in 1913',
        answer: 'Fruit Market',
      },
      {
        id: 'ws1_cloze_4',
        masked: 'S _ _ p h _ _ s _ s',
        hint: 'traditional Tong Lau buildings with shops downstairs',
        answer: 'Shophouses',
      },
    ],
    ws1TrueFalse: [
      {
        id: 'ws1_tf_1',
        statement: 'In the past, many families in Yaumati lived and worked on wooden boats.',
        correct: 'True',
      },
      {
        id: 'ws1_tf_2',
        statement: 'Old Yaumati had an MTR station and tall glass skyscrapers everywhere.',
        correct: 'False',
      },
      {
        id: 'ws1_tf_3',
        statement: 'People used to buy jade and fresh fruit in traditional street markets.',
        correct: 'True',
      },
    ],
    bonus: {
      title: 'Early-Finisher Bonus: 1955 Time-Traveller Postcard',
      subtitle: 'Unlocked because you finished with time to spare!',
      estimatedMins: '3–4 mins',
      prompt:
        'Imagine you stepped out of a time machine in Yaumati in 1955. Write a quick postcard back to your 2026 classmates!',
      fields: [
        {
          id: 'ws1_bonus_greeting',
          label: 'Postcard Headline (e.g. Greetings from 1955 Typhoon Shelter!)',
          placeholder: 'Greetings from 1955 Yaumati!',
        },
        {
          id: 'ws1_bonus_body',
          label: 'Write 2 vivid sentences describing what you saw and heard (use Past Tense):',
          placeholder: 'Yesterday I walked past the red-brick Fruit Market and heard fishermen singing near the boats...',
          multiline: true,
        },
      ],
    },
    coreFieldIds: [
      'ws1_spark_1',
      'ws1_spark_2',
      'ws1_spark_3',
      'ws1_cloze_1',
      'ws1_cloze_2',
      'ws1_cloze_3',
      'ws1_cloze_4',
      'ws1_tf_1',
      'ws1_tf_2',
      'ws1_tf_3',
    ],
  },

  ws2: {
    id: 'ws2',
    lessonId: 'l2',
    lessonNumber: 2,
    shortLabel: 'WS 2',
    paperLabel: 'A4 Portrait',
    headerBadge: 'Lesson 2 of 5 · Comparing Then & Now',
    title: 'Yaumati Then & Now: 1960 vs. 2026',
    sparkTitle: '1. SPARK — 2 Stars & 1 Problem in Yaumati Today',
    sparkInstruction: 'Name 2 great features in Yaumati today and 1 real street problem we should fix.',
    discoverTitle: '2. DISCOVER — Comparing Past & Present + Street Fairness Check',
    wordBankTitle: '3. WORD BANK (Use or tick at least 3 words below!)',
    wordBankTarget: 3,
    wordBankColumns: [
      {
        heading: 'Then vs. Now',
        words: ['in the past', 'now', 'modern', 'convenient', 'MTR station'],
      },
      {
        heading: 'Street Problems',
        words: ['heavy traffic', 'narrow pavement', 'noisy', 'steep stairs'],
      },
      {
        heading: 'People & Values',
        words: ['elderly neighbours', 'safe', 'fair', 'accessible', 'improve'],
      },
    ],
    challengeTitle: '4. BIG CHALLENGE — Compare & Critique Our Neighbourhood',
    guidedOptionLabel: 'Option 1 (Guided · 3–4★): Complete the compare & critique frames.',
    challengeOptionLabel: 'Option 2 (Challenge · 5★): Write a 4-sentence Then-vs-Now comparison paragraph.',
    guidedLines: [
      {
        id: 'g1',
        segments: [
          { text: 'In the past, Yaumati had' },
          { fieldId: 'ws2_c1a', placeholder: 'e.g. low shophouses', widthClass: 'w-48' },
          { text: ', but now there is/are' },
          { fieldId: 'ws2_c1b', placeholder: 'e.g. tall flats and an MTR station', widthClass: 'w-56' },
          { text: '.' },
        ],
      },
      {
        id: 'g2',
        segments: [
          { text: 'Today, our neighbourhood is more' },
          { fieldId: 'ws2_c2', placeholder: 'e.g. modern and convenient', widthClass: 'w-56' },
          { text: 'than before.' },
        ],
      },
      {
        id: 'g3',
        segments: [
          { text: 'However, one problem in Yaumati today is' },
          { fieldId: 'ws2_c3', placeholder: 'e.g. heavy traffic and narrow pavements', widthClass: 'flex-1 min-w-[240px]' },
          { text: '.' },
        ],
      },
      {
        id: 'g4',
        segments: [
          { text: 'This makes life difficult for' },
          { fieldId: 'ws2_c4', placeholder: 'e.g. elderly neighbours and young children', widthClass: 'w-64' },
          { text: ', so we should improve it.' },
        ],
      },
    ],
    challengePrompt:
      'Compare Yaumati in 1960 and 2026 using "There was/were" vs. "Now there is/are", and explain one real street fairness problem using "However" and "so".',
    challengeChecklist: [
      'Contrasted 1960 (was/were) with 2026 (is/are)',
      'Used comparative or contrast linkers (more... than, but, however)',
      'Identified who is affected by a street fairness problem',
    ],
    starLabels: {
      s5: '5 Stars (Clear contrast + critique)',
      s4: '4 Stars (Good comparison)',
      s3: '3 Stars (Guided)',
    },
    ws2Comparison: [
      {
        topic: '1. Transport',
        pastId: 'ws2_cmp_1p',
        pastPrefix: 'People travelled by',
        pastPlaceholder: 'wooden boats and buses',
        presentId: 'ws2_cmp_1n',
        presentPrefix: 'People travel by',
        presentPlaceholder: 'MTR and modern buses',
      },
      {
        topic: '2. Buildings',
        pastId: 'ws2_cmp_2p',
        pastPrefix: 'There were low',
        pastPlaceholder: 'shophouses (Tong Lau)',
        presentId: 'ws2_cmp_2n',
        presentPrefix: 'There are tall',
        presentPlaceholder: 'residential towers and malls',
      },
      {
        topic: '3. Streets',
        pastId: 'ws2_cmp_3p',
        pastPrefix: 'Streets were',
        pastPlaceholder: 'quieter with street stalls',
        presentId: 'ws2_cmp_3n',
        presentPrefix: 'Streets are',
        presentPlaceholder: 'brighter but have heavy traffic',
      },
    ],
    ws2Fairness: [
      {
        id: 'ws2_fair_1',
        scene: '1. Cardboard boxes blocking a narrow pavement outside a shop',
        correct: 'Needs Improvement',
      },
      {
        id: 'ws2_fair_2',
        scene: '2. Shaded benches and trees near Temple Square for elderly neighbours',
        correct: 'Fair & Safe',
      },
      {
        id: 'ws2_fair_3',
        scene: '3. Steep footbridge stairs with no ramp or elevator',
        correct: 'Needs Improvement',
      },
    ],
    bonus: {
      title: 'Early-Finisher Bonus: Junior Street Inspector Ticket',
      subtitle: 'Spot one real location near YCPS and propose a Before → After fix.',
      estimatedMins: '3–4 mins',
      prompt: 'Put on your District Inspector badge! Pick one street near our school and write a quick upgrade ticket.',
      fields: [
        {
          id: 'ws2_bonus_spot',
          label: 'Street or Spot Name (e.g. Outside Yau Ma Tei MTR Exit C)',
          placeholder: 'e.g. Pavement near Nathan Road crossing',
        },
        {
          id: 'ws2_bonus_fix',
          label: 'Before → After Upgrade Idea (1–2 sentences):',
          placeholder: 'Before: The pavement is too narrow for wheelchairs. After: Widen the path and add a clear ramp.',
          multiline: true,
        },
      ],
    },
    coreFieldIds: [
      'ws2_spark_1',
      'ws2_spark_2',
      'ws2_spark_3',
      'ws2_cmp_1p',
      'ws2_cmp_1n',
      'ws2_cmp_2p',
      'ws2_cmp_2n',
      'ws2_cmp_3p',
      'ws2_cmp_3n',
      'ws2_fair_1',
      'ws2_fair_2',
      'ws2_fair_3',
    ],
  },

  ws3: {
    id: 'ws3',
    lessonId: 'l3',
    lessonNumber: 3,
    shortLabel: 'WS 3',
    paperLabel: 'A4 Portrait',
    headerBadge: 'Lesson 3 of 5 · Empathy & Modal Verbs',
    title: 'Caring for Our Neighbours: Community Voices & Action',
    sparkTitle: '1. SPARK — Who Needs a Helping Hand in Yaumati?',
    sparkInstruction: 'List 3 groups of neighbours in Yaumati who need safe, caring, accessible streets.',
    discoverTitle: '2. DISCOVER — Matching Community Voices to Caring Solutions',
    wordBankTitle: '3. WORD BANK (Use or tick at least 3 words below!)',
    wordBankTarget: 3,
    wordBankColumns: [
      {
        heading: 'Neighbours',
        words: ['elderly residents', 'wheelchair users', 'shopkeepers', 'students'],
      },
      {
        heading: 'Action Verbs',
        words: ['should keep clear', 'should slow down', 'can plant', 'can share'],
      },
      {
        heading: 'Values & Results',
        words: ['empathy', 'kindness', 'shaded', 'safe', 'welcoming', 'respect'],
      },
    ],
    challengeTitle: '4. BIG CHALLENGE — Our Community Care Pledge',
    guidedOptionLabel: 'Option 1 (Guided · 3–4★): Complete the Community Care Pledge.',
    challengeOptionLabel: 'Option 2 (Challenge · 5★): Write a 4-sentence Community Care Action Plan.',
    guidedLines: [
      {
        id: 'g1',
        segments: [
          { text: 'In Yaumati, we must care for' },
          { fieldId: 'ws3_c1a', placeholder: 'e.g. elderly residents', widthClass: 'w-48' },
          { text: 'and' },
          { fieldId: 'ws3_c1b', placeholder: 'e.g. wheelchair users', widthClass: 'w-48' },
          { text: '.' },
        ],
      },
      {
        id: 'g2',
        segments: [
          { text: 'Right now, they face a problem because' },
          { fieldId: 'ws3_c2', placeholder: 'e.g. pavements are blocked and streets are noisy', widthClass: 'flex-1 min-w-[240px]' },
          { text: '.' },
        ],
      },
      {
        id: 'g3',
        segments: [
          { text: 'To show empathy and respect, we should' },
          { fieldId: 'ws3_c3', placeholder: 'e.g. keep walkways clear and plant shaded trees', widthClass: 'flex-1 min-w-[240px]' },
          { text: '.' },
        ],
      },
      {
        id: 'g4',
        segments: [
          { text: 'If everyone works together, Yaumati will become a' },
          { fieldId: 'ws3_c4', placeholder: 'e.g. safe, kind, and welcoming', widthClass: 'w-56' },
          { text: 'home.' },
        ],
      },
    ],
    challengePrompt:
      'Write a 4-sentence Community Care Action Plan for Yaumati using "must", "should", and "can" to explain how students, drivers, and shopkeepers can show empathy and respect.',
    challengeChecklist: [
      'Used modal verbs accurately (should / must / can + base verb)',
      'Named specific neighbours (elderly, workers, students, wheelchair users)',
      'Connected actions to empathy, kindness, or respect',
    ],
    starLabels: {
      s5: '5 Stars (Strong modals + empathy)',
      s4: '4 Stars (Clear care ideas)',
      s3: '3 Stars (Guided)',
    },
    ws3Voices: [
      {
        id: 'ws3_v1',
        name: '1. Grandma Chan (82)',
        role: 'Uses a walking frame',
        problem: 'The pavement is narrow and blocked by boxes.',
        starter: 'Shopkeepers should',
        placeholder: 'keep the pavement clear and store boxes inside',
      },
      {
        id: 'ws3_v2',
        name: '2. Uncle Lee (60)',
        role: 'Fruit Market worker',
        problem: 'Summer afternoons are very hot with little shade.',
        starter: 'The community can',
        placeholder: 'plant shaded trees and build cool rest benches',
      },
      {
        id: 'ws3_v3',
        name: '3. Mei-Ling (10)',
        role: 'P5 student at YCPS',
        problem: 'Cars drive fast near the school crossing.',
        starter: 'Drivers should',
        placeholder: 'slow down and stop safely for students',
      },
    ],
    bonus: {
      title: 'Early-Finisher Bonus: Kindness Hero Mini-Dialogue',
      subtitle: 'Act it out with a partner or write a 3-line polite conversation!',
      estimatedMins: '3–4 mins',
      prompt: 'Imagine you meet Grandma Chan or Uncle Lee in Yaumati today. Write a short, respectful conversation offering help.',
      fields: [
        {
          id: 'ws3_bonus_line1',
          label: 'You (YCPS Student):',
          placeholder: 'Good afternoon, Grandma Chan! May I help you carry your bags past these boxes?',
        },
        {
          id: 'ws3_bonus_line2',
          label: 'Neighbour:',
          placeholder: 'Thank you so much! That is very kind of you.',
        },
        {
          id: 'ws3_bonus_line3',
          label: 'You (Your Caring Promise):',
          placeholder: 'You are welcome! We should always keep Yaumati safe and welcoming for everyone.',
        },
      ],
    },
    coreFieldIds: ['ws3_spark_1', 'ws3_spark_2', 'ws3_spark_3', 'ws3_v1', 'ws3_v2', 'ws3_v3'],
  },

  ws4: {
    id: 'ws4',
    lessonId: 'l4',
    lessonNumber: 4,
    shortLabel: 'WS 4',
    paperLabel: 'A3 Landscape / Blueprint',
    isLandscapePrint: true,
    headerBadge: 'Lesson 4 of 5 · Future 2050 Design Studio',
    title: 'Yaumati 2050 Blueprint: Designing Our Future Neighbourhood',
    sparkTitle: '1. SPARK — 3 Futuristic Wishes for Yaumati in 2050',
    sparkInstruction: 'Brainstorm 3 bold, eco-friendly, or caring wishes for Yaumati 25 years from now.',
    discoverTitle: '2. DISCOVER — Our 2050 Yaumati Blueprint (First Conditional)',
    wordBankTitle: '3. WORD BANK (Use or tick at least 3 words in Lessons 4 & 5!)',
    wordBankTarget: 3,
    wordBankColumns: [
      {
        heading: '2050 Tech & Eco',
        words: ['rooftop garden', 'solar lights', 'vertical forest', 'pedestrian zone'],
      },
      {
        heading: 'Caring & Heritage',
        words: ['street elevator', 'wide ramp', 'heritage museum', 'community hub'],
      },
      {
        heading: 'Future Modals & Values',
        words: ['will', 'could', 'might', 'eco-friendly', 'inclusive', 'proud'],
      },
    ],
    challengeTitle: '4. BIG CHALLENGE — Draft Your 2050 Pitch Script',
    guidedOptionLabel: 'Option 1 (Guided · 3–4★): Complete the 4-sentence pitch script.',
    challengeOptionLabel: 'Option 2 (Challenge · 5★): Write your own 60-second 2050 Mayor Pitch.',
    guidedLines: [
      {
        id: 'g1',
        segments: [
          { text: 'In the year 2050, Yaumati will be more' },
          { fieldId: 'ws4_c1a', placeholder: 'e.g. eco-friendly', widthClass: 'w-44' },
          { text: 'and' },
          { fieldId: 'ws4_c1b', placeholder: 'e.g. inclusive', widthClass: 'w-44' },
          { text: '.' },
        ],
      },
      {
        id: 'g2',
        segments: [
          { text: 'Near' },
          { fieldId: 'ws4_c2a', placeholder: 'e.g. the Fruit Market', widthClass: 'w-44' },
          { text: ', we will build' },
          { fieldId: 'ws4_c2b', placeholder: 'e.g. a rooftop garden and wide ramp', widthClass: 'flex-1 min-w-[220px]' },
          { text: '.' },
        ],
      },
      {
        id: 'g3',
        segments: [
          { text: 'This could help' },
          { fieldId: 'ws4_c3a', placeholder: 'e.g. elderly neighbours', widthClass: 'w-48' },
          { text: 'because' },
          { fieldId: 'ws4_c3b', placeholder: 'e.g. they can walk safely in cool shade', widthClass: 'flex-1 min-w-[220px]' },
          { text: '.' },
        ],
      },
      {
        id: 'g4',
        segments: [
          { text: 'We will also protect' },
          { fieldId: 'ws4_c4', placeholder: 'e.g. Tin Hau Temple and old brick arches', widthClass: 'w-72' },
          { text: "so everyone remembers Yaumati's heritage." },
        ],
      },
    ],
    challengePrompt:
      'Draft your own 4–6 sentence 60-second pitch script for the Lesson 5 Showcase! Include a greeting, your Eco + Caring + Heritage upgrades using "If we..., then...", and a proud closing.',
    challengeChecklist: [
      'Used First Conditional (If we + present, ... will/could + base verb)',
      'Combined Eco-friendly + Caring/Inclusive + Heritage features',
      'Ready to read aloud in 60 seconds with clear signposting',
    ],
    starLabels: {
      s5: '5 Stars (Complete blueprint + pitch)',
      s4: '4 Stars (Strong 2050 design)',
      s3: '3 Stars (Guided)',
    },
    ws4Spots: ['Temple Street', 'Fruit Market', 'Outside Our School', 'Yau Ma Tei Park'],
    ws4Conditionals: [
      {
        id: 'eco',
        label: '1. Green / Eco Upgrade',
        ifPrefix: 'If we add',
        ifFieldId: 'ws4_cond_1_if',
        ifPlaceholder: 'rooftop gardens and solar lights',
        thenFieldId: 'ws4_cond_1_then',
        thenPlaceholder: 'the street will stay cool and save clean energy',
      },
      {
        id: 'caring',
        label: '2. Caring / Inclusive Upgrade',
        ifPrefix: 'If we build',
        ifFieldId: 'ws4_cond_2_if',
        ifPlaceholder: 'a street elevator and wide ramps',
        thenFieldId: 'ws4_cond_2_then',
        thenPlaceholder: 'elderly neighbours and wheelchair users will travel safely',
      },
      {
        id: 'heritage',
        label: '3. Heritage / Culture Upgrade',
        ifPrefix: 'If we create',
        ifFieldId: 'ws4_cond_3_if',
        ifPlaceholder: 'a mini heritage museum inside old shophouses',
        thenFieldId: 'ws4_cond_3_then',
        thenPlaceholder: 'visitors will remember Yaumati history with pride',
      },
    ],
    bonus: {
      title: 'Early-Finisher Bonus: 2050 Mayor Slogan & Q&A Shield',
      subtitle: 'Prepare for tough audience questions at the Lesson 5 Showcase!',
      estimatedMins: '3–4 mins',
      prompt: 'Give your 2050 blueprint a memorable campaign slogan and prepare one confident Q&A answer.',
      fields: [
        {
          id: 'ws4_bonus_slogan',
          label: 'Catchy 2050 Slogan (5–8 words):',
          placeholder: 'Green Roots, Caring Streets: Yaumati 2050!',
        },
        {
          id: 'ws4_bonus_qa',
          label: 'Audience Question: "How will your design help elderly neighbours?" Your Answer:',
          placeholder: 'Our design includes shaded benches and a step-free elevator so Grandma Chan can visit the market comfortably.',
          multiline: true,
        },
      ],
    },
    coreFieldIds: [
      'ws4_spark_1',
      'ws4_spark_2',
      'ws4_spark_3',
      'ws4_spot',
      'ws4_cond_1_if',
      'ws4_cond_1_then',
      'ws4_cond_2_if',
      'ws4_cond_2_then',
      'ws4_cond_3_if',
      'ws4_cond_3_then',
    ],
  },

  ws5: {
    id: 'ws5',
    lessonId: 'l5',
    lessonNumber: 5,
    shortLabel: 'WS 5',
    paperLabel: 'A4 Portrait',
    headerBadge: 'Lesson 5 of 5 · Showcase & Unit Reflection',
    title: 'Yaumati 2050 Showcase: Live Pitch, Peer Feedback & Reflection',
    sparkTitle: '1. SPARK — 60-Second Presenter Checklist',
    sparkInstruction: 'Tick all 3 presenter habits before your group or pair steps up to pitch!',
    discoverTitle: '2. DISCOVER — Gallery Walk & Structured Peer Feedback',
    wordBankTitle: '3. SHOWCASE VOCABULARY CHECK (Tick phrases you used in speaking or feedback!)',
    wordBankTarget: 3,
    wordBankColumns: [
      {
        heading: 'Pitch Signposts',
        words: ['Good morning everyone', 'In the year 2050', 'If we build', 'Thank you for listening'],
      },
      {
        heading: 'Constructive Praise',
        words: ['creative', 'eco-friendly', 'inclusive', 'thoughtful'],
      },
      {
        heading: 'Catholic & Civic Values',
        words: ['grateful', 'empathy', 'respect', 'proud'],
      },
    ],
    challengeTitle: '4. BIG CHALLENGE — My 5-Lesson Unit Reflection',
    guidedOptionLabel: 'Option 1 (Guided · 3–4★): Complete the 3 unit reflection sentences.',
    challengeOptionLabel: 'Option 2 (Challenge · 5★): Write a full Past → Present → Future reflection journal.',
    guidedLines: [
      {
        id: 'g1',
        segments: [
          { text: '1. One thing I learned about Old Yaumati is' },
          { fieldId: 'ws5_r1', placeholder: 'e.g. boat families lived in the typhoon shelter', widthClass: 'flex-1 min-w-[240px]' },
          { text: '.' },
        ],
      },
      {
        id: 'g2',
        segments: [
          { text: '2. One way we can care for our neighbours today is' },
          { fieldId: 'ws5_r2', placeholder: 'e.g. keeping pavements clear and giving up seats', widthClass: 'flex-1 min-w-[240px]' },
          { text: '.' },
        ],
      },
      {
        id: 'g3',
        segments: [
          { text: '3. My favourite Yaumati 2050 idea in our class is' },
          { fieldId: 'ws5_r3', placeholder: 'e.g. the solar rooftop garden over the Fruit Market', widthClass: 'flex-1 min-w-[240px]' },
          { text: '.' },
        ],
      },
    ],
    challengePrompt:
      'Write a 4-sentence Past → Present → Future reflection connecting what you learned from Old Yaumati, how we show kindness today, and how your class can inspire Yaumati 2050.',
    challengeChecklist: [
      'Connected Past (heritage), Present (empathy), and Future (2050 vision)',
      'Praised a classmate’s idea with a specific reason ("because...")',
      'Completed your honest Final Unit Star Rating',
    ],
    starLabels: {
      s5: '5 Stars (Superstar Citizen!)',
      s4: '4 Stars (Confident Citizen)',
      s3: '3 Stars (Growing Citizen)',
    },
    ws5Checklist: [
      { id: 'ws5_chk_1', bold: 'Tablets flat', rest: 'on the desk during speaking' },
      { id: 'ws5_chk_2', bold: 'Clear, loud voice', rest: '& eye contact with the audience' },
      { id: 'ws5_chk_3', bold: 'Point to our 2050 Blueprint', rest: 'while explaining each upgrade' },
    ],
    bonus: {
      title: 'Early-Finisher Bonus: Time Capsule Letter to My 2050 Self',
      subtitle: 'In 2050, you will be around 35 years old! Leave yourself a message.',
      estimatedMins: '3–4 mins',
      prompt: 'Seal a short note in the YCPS 2050 Time Capsule for your future self.',
      fields: [
        {
          id: 'ws5_bonus_keep',
          label: 'One special thing in Yaumati I hope NEVER disappears:',
          placeholder: 'I hope the Tin Hau Temple, Fruit Market arches, and friendly neighbours never disappear.',
        },
        {
          id: 'ws5_bonus_promise',
          label: 'One promise I make as a Yaumati citizen today:',
          placeholder: 'I promise to treat elderly neighbours with respect and help keep our streets green and clean.',
          multiline: true,
        },
      ],
    },
    coreFieldIds: [
      'ws5_chk_1',
      'ws5_chk_2',
      'ws5_chk_3',
      'ws5_fb1_who',
      'ws5_fb1_idea',
      'ws5_fb1_help',
      'ws5_fb2_who',
      'ws5_fb2_idea',
      'ws5_fb2_help',
    ],
  },
};

/**
 * Complete Teacher Demo Sample Answers (both Guided & Challenge tracks + Bonus)
 * so the teacher can model expectations live on the board and then Wipe Clean.
 */
export const WORKSHEET_SAMPLE_ANSWERS: Record<WorksheetId, WorksheetAnswers> = {
  ws1: {
    ws1_spark_1: 'Yau Ma Tei MTR Station',
    ws1_spark_2: 'Tin Hau Temple Square',
    ws1_spark_3: 'Yau Ma Tei Fruit Market',
    ws1_cloze_1: 'Temple',
    ws1_cloze_2: 'Typhoon Shelter',
    ws1_cloze_3: 'Fruit Market',
    ws1_cloze_4: 'Shophouses',
    ws1_tf_1: 'True',
    ws1_tf_2: 'False',
    ws1_tf_3: 'True',
    ws1_c1a: 'a busy typhoon shelter',
    ws1_c1b: 'traditional shophouses',
    ws1_c2: 'fish near the harbour and trade fresh fruit at the market',
    ws1_c3: 'crowded and hard-working',
    ws1_c4a: 'grateful',
    ws1_c4b: 'our grandparents built a warm, resilient heritage for us',
    ws1_challenge_free:
      'In the past, Yaumati had a busy typhoon shelter and traditional shophouses along the streets. Many families used to live on wooden boats, fish at dawn, and trade fresh produce at the historic fruit market. Life was crowded, yet people were hard-working and helped one another. Today, I feel deeply grateful for our neighbourhood heritage.',
    ws1_stars: '5',
    ws1_bonus_greeting: 'Greetings from 1955 Yau Ma Tei Typhoon Shelter!',
    ws1_bonus_body:
      'Yesterday I walked past the red-brick Fruit Market and saw wooden junks floating peacefully in the harbour. People traded baskets of oranges and prayed at Tin Hau Temple for calm seas.',
  },
  ws2: {
    ws2_spark_1: 'Fast and convenient MTR station right in the neighbourhood',
    ws2_spark_2: 'Shaded banyan trees and benches at Temple Square',
    ws2_spark_3: 'Cardboard boxes blocking narrow pavements near busy shops',
    ws2_cmp_1p: 'wooden boats, trams, and old buses',
    ws2_cmp_1n: 'the MTR, electric buses, and taxis',
    ws2_cmp_2p: 'traditional shophouses (Tong Lau)',
    ws2_cmp_2n: 'modern residential towers and offices',
    ws2_cmp_3p: 'quieter with small street markets',
    ws2_cmp_3n: 'brighter but noisy with heavy traffic',
    ws2_fair_1: 'Needs Improvement',
    ws2_fair_2: 'Fair & Safe',
    ws2_fair_3: 'Needs Improvement',
    ws2_c1a: 'low shophouses and wooden junks',
    ws2_c1b: 'modern towers and an MTR station',
    ws2_c2: 'modern and convenient',
    ws2_c3: 'heavy traffic and narrow pavements with steep stairs',
    ws2_c4: 'elderly neighbours and wheelchair users',
    ws2_challenge_free:
      'In the past, there were low shophouses and wooden fishing boats in Yaumati, but now there is a convenient MTR station and tall modern flats. Today our streets are faster and brighter than before. However, heavy traffic and narrow pavements with steep stairs still cause trouble. This makes daily travel unfair for elderly neighbours, so we must improve accessibility.',
    ws2_stars: '5',
    ws2_bonus_spot: 'Footbridge near Waterloo Road & Nathan Road',
    ws2_bonus_fix:
      'Before: Steep stairs make it exhausting for grandparents with shopping trolleys. After: Install a covered street elevator and non-slip tactile tiles.',
  },
  ws3: {
    ws3_spark_1: 'Elderly residents using walking frames',
    ws3_spark_2: 'Wheelchair users and parents with strollers',
    ws3_spark_3: 'Outdoor market workers and young primary students',
    ws3_v1: 'keep the pavement clear and store empty boxes neatly indoors',
    ws3_v2: 'plant shaded trees and add cool misting rest benches',
    ws3_v3: 'slow down and always stop safely at the school zebra crossing',
    ws3_c1a: 'elderly residents',
    ws3_c1b: 'wheelchair users and students',
    ws3_c2: 'pavements are narrow and summer heat makes walking tiring',
    ws3_c3: 'keep walkways clear, slow down near schools, and share shaded spaces',
    ws3_c4: 'safe, kind, and welcoming',
    ws3_challenge_free:
      'In Yaumati, we must care for elderly residents, wheelchair users, and hard-working shopkeepers. Right now, narrow blocked pavements and fast traffic make daily walks stressful. To show empathy and respect, shopkeepers should keep pavements clear, drivers should slow down near our school, and students can plant community flowers. Together we can make Yaumati a welcoming home for all.',
    ws3_stars: '5',
    ws3_bonus_line1: 'Good afternoon, Grandma Chan! May I help you carry your groceries past the crowded corner?',
    ws3_bonus_line2: 'Oh, thank you so much! You students from YCPS are always so polite and helpful.',
    ws3_bonus_line3: 'You are very welcome! Showing empathy and respect makes our Yaumati streets safer for everyone.',
  },
  ws4: {
    ws4_spark_1: 'Solar-powered vertical forests on every tower',
    ws4_spark_2: 'Quiet, shaded pedestrian zones outside our school',
    ws4_spark_3: 'A glowing Heritage Museum celebrating Old Yaumati',
    ws4_spot: 'Fruit Market',
    ws4_cond_1_if: 'a solar rooftop garden and vertical forest',
    ws4_cond_1_then: 'the market will stay 5 degrees cooler and use clean energy',
    ws4_cond_2_if: 'a smooth street elevator and wide ramps',
    ws4_cond_2_then: 'elderly neighbours and wheelchair users will shop safely',
    ws4_cond_3_if: 'a mini heritage museum inside the 1913 brick arches',
    ws4_cond_3_then: 'young people will feel proud of Yaumati history',
    ws4_c1a: 'eco-friendly',
    ws4_c1b: 'inclusive',
    ws4_c2a: 'the historic Fruit Market',
    ws4_c2b: 'a solar rooftop garden, wide ramps, and shaded community hub',
    ws4_c3a: 'elderly neighbours and market workers',
    ws4_c3b: 'they will have cool air and step-free paths every day',
    ws4_c4: 'the 1913 red-brick arches and Tin Hau Temple',
    ws4_challenge_free:
      'Good morning, neighbours! In the year 2050, Yaumati will be more eco-friendly and inclusive than ever before. Near the Fruit Market, if we add a solar rooftop garden, the street will stay cool and green. If we build wide ramps and a street elevator, elderly neighbours could travel safely with dignity. Best of all, we will protect our 1913 brick heritage museum so everyone stays proud of our roots!',
    ws4_stars: '5',
    ws4_bonus_slogan: 'Green Roofs, Caring Steps: Yaumati 2050!',
    ws4_bonus_qa:
      'Our blueprint adds shaded rest benches, smooth non-slip wide ramps, and a glass street elevator so Grandma Chan can visit the Fruit Market and Temple Square comfortably.',
  },
  ws5: {
    ws5_chk_1: true,
    ws5_chk_2: true,
    ws5_chk_3: true,
    ws5_fb1_who: 'Group 2 (Team Eco-Temple)',
    ws5_fb1_idea: 'a solar-lit shaded pedestrian zone around Temple Street',
    ws5_fb1_help: 'elderly residents rest safely while keeping evening markets vibrant',
    ws5_fb2_who: 'Group 4 (Team Green School)',
    ws5_fb2_idea: 'a vertical forest wall and wide safety crossing outside YCPS',
    ws5_fb2_help: 'students breathe cleaner air and cross the road without fast traffic',
    ws5_r1: 'fishermen and families used to live on wooden boats in the typhoon shelter and pray at Tin Hau Temple',
    ws5_r2: 'keeping pavements clear, greeting elders politely, and slowing down near crossings',
    ws5_r3: 'the Fruit Market Rooftop Garden & Heritage Hub because it blends nature, care, and history',
    ws5_challenge_free:
      'Over these five lessons, I learned that Old Yaumati grew from hard-working boat families and traditional shophouses, which makes me deeply grateful. Today, we can show empathy and respect by keeping narrow streets clear for elderly neighbours. Listening to our class pitches inspired me, especially the solar rooftop garden idea. I am proud to help shape a greener, kinder Yaumati 2050!',
    ws5_stars: '5',
    ws5_bonus_keep: 'I hope the historic Tin Hau Temple, banyan trees, and warm neighbourhood spirit never disappear.',
    ws5_bonus_promise:
      'I promise to care for our environment, speak with kindness to elderly neighbours, and stay proud of our Yaumati roots.',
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

  // Combine all string text values (excluding data:image URLs & stars/meta)
  const combinedText = Object.entries(answers)
    .filter(([k, v]) => typeof v === 'string' && !v.startsWith('data:image') && !k.endsWith('_stars'))
    .map(([, v]) => (v as string).toLowerCase())
    .join(' ');

  ws.wordBankColumns.forEach((col) => {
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

  if (track === 'guided') {
    ws.guidedLines.forEach((line) => {
      line.segments.forEach((seg) => {
        if (seg.fieldId) required.push(seg.fieldId);
      });
    });
  } else {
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
