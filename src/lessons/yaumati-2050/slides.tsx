import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Sparkles,
  Star,
  Tablet,
  Users,
} from 'lucide-react';
import { GroupingMode, LessonId } from '../../shell/types';
import {
  CommunityVoicesSvg,
  FuturisticSkylineSvg,
  OldLandmarksSvg,
  ShowcaseStarSvg,
  Tech2050Svg,
  ThenVsNowSvg,
} from './artwork';
import { getSlideText } from './slideDefaults';

interface YaumatiSlidesProps {
  lessonId: LessonId;
  slideIndex: number;
  schoolName: string;
  groupingMode: GroupingMode;
  textOverrides: Record<string, string>;
  onRevealAnswer: () => void;
  onOpenWorksheet: () => void;
  onCelebrate: () => void;
}

const ModeCardsRow: React.FC<{
  groupingMode: GroupingMode;
  solo: React.ReactNode;
  pair: React.ReactNode;
  group: React.ReactNode;
  pairSubtitle?: string;
  groupSubtitle?: string;
}> = ({ groupingMode, solo, pair, group, pairSubtitle, groupSubtitle }) => {
  const dim = (mode: 'solo' | 'pair' | 'group') =>
    groupingMode !== 'all' && groupingMode !== mode ? 'opacity-25 scale-[0.99]' : 'opacity-100';
  const ring = (mode: 'solo' | 'pair' | 'group', activeBorder: string) =>
    groupingMode === mode ? activeBorder : 'border-slate-700/80';

  return (
    <div className="grid grid-cols-3 gap-4 mt-4">
      <div
        className={`rounded-xl p-4 bg-[#111D2E] border transition-all duration-200 ${dim('solo')} ${ring('solo', 'border-emerald-400 shadow-lg shadow-emerald-500/10')}`}
      >
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-display text-sm font-bold text-emerald-400">Solo · Individual</h4>
          <span className="text-[11px] font-mono text-slate-400">1 student</span>
        </div>
        <div className="text-sm text-slate-200 leading-relaxed">{solo}</div>
      </div>

      <div
        className={`rounded-xl p-4 bg-[#181B29] border transition-all duration-200 ${dim('pair')} ${ring('pair', 'border-amber-400 shadow-lg shadow-amber-500/10')}`}
      >
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-display text-sm font-bold text-amber-400">
            Pair · A &amp; B{pairSubtitle ? ` · ${pairSubtitle}` : ''}
          </h4>
          <span className="text-[11px] font-mono text-slate-400">1 tablet</span>
        </div>
        <div className="text-sm text-slate-200 leading-relaxed">{pair}</div>
      </div>

      <div
        className={`rounded-xl p-4 bg-[#16192E] border transition-all duration-200 ${dim('group')} ${ring('group', 'border-indigo-400 shadow-lg shadow-indigo-500/10')}`}
      >
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-display text-sm font-bold text-indigo-300">
            Group · A–E{groupSubtitle ? ` · ${groupSubtitle}` : ''}
          </h4>
          <span className="text-[11px] font-mono text-slate-400">Team of 5</span>
        </div>
        <div className="text-sm text-slate-200 leading-relaxed">{group}</div>
      </div>
    </div>
  );
};

const SlideHeader: React.FC<{
  kicker: string;
  title: string;
  time: string;
  action?: React.ReactNode;
}> = ({ kicker, title, time, action }) => (
  <div className="flex items-start justify-between gap-6 pb-4 mb-5 border-b border-slate-800">
    <div className="space-y-1">
      <p className="text-xs font-semibold text-sky-400 tracking-wide">{kicker}</p>
      <h2 className="font-display text-[32px] font-bold text-white leading-tight [text-wrap:balance]">
        {title}
      </h2>
    </div>
    <div className="flex items-center gap-3 shrink-0 pt-1">
      <span className="font-mono tabular-nums text-sm font-semibold text-amber-300">{time}</span>
      {action}
    </div>
  </div>
);

const WordBankColumns: React.FC<{
  columns: { title: string; words: string[] }[];
}> = ({ columns }) => (
  <div className="grid grid-cols-3 gap-4 my-3">
    {columns.map((col) => (
      <div key={col.title} className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
        <h5 className="text-xs font-bold text-sky-300 pb-2 mb-2.5 border-b border-slate-800">
          {col.title}
        </h5>
        <div className="flex flex-wrap gap-1.5">
          {col.words.map((w) => (
            <span
              key={w}
              className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-100 text-xs font-medium border border-slate-700/80"
            >
              {w}
            </span>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const YaumatiSlides: React.FC<YaumatiSlidesProps> = ({
  lessonId,
  slideIndex,
  schoolName,
  groupingMode,
  textOverrides,
  onRevealAnswer,
  onOpenWorksheet,
  onCelebrate,
}) => {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRevealed({});
  }, [lessonId, slideIndex]);

  const toggleReveal = (id: string) => {
    setRevealed((prev) => {
      const nextVal = !prev[id];
      if (nextVal) onRevealAnswer();
      return { ...prev, [id]: nextVal };
    });
  };

  const t = (key: string) => getSlideText(textOverrides, lessonId, slideIndex, key);

  const worksheetBtn = (
    <button
      type="button"
      onClick={onOpenWorksheet}
      className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
    >
      <FileText className="w-3.5 h-3.5" />
      <span>Open Interactive Worksheet</span>
    </button>
  );

  // UNIVERSAL SLIDES 0..3 (Shared across L1..L5)
  if (slideIndex === 0) {
    const timeline = [
      { id: 'l1', label: 'L1 · Old Yaumati (Past)' },
      { id: 'l2', label: 'L2 · 1960 vs. 2026' },
      { id: 'l3', label: 'L3 · Caring Neighbours' },
      { id: 'l4', label: 'L4 · 2050 Blueprint' },
      { id: 'l5', label: 'L5 · 2050 Showcase' },
    ];
    return (
      <section className="slide-container">
        <SlideHeader
          kicker={`${schoolName} · Primary 5 NET`}
          title={t('u_0_title')}
          time="Unit Horizon"
        />
        <FuturisticSkylineSvg className="w-full h-[185px] mb-5" />
        <div className="rounded-xl bg-[#131F35] border border-amber-400/35 p-5 mb-5">
          <p className="text-xs font-bold text-amber-300 mb-1.5">Big Unit Question</p>
          <p className="text-lg text-slate-100 font-medium leading-relaxed">{t('u_0_question')}</p>
        </div>
        <div className="grid grid-cols-5 gap-3 mt-auto">
          {timeline.map((step) => {
            const active = step.id === lessonId;
            return (
              <div
                key={step.id}
                className={`rounded-lg px-3 py-2.5 border text-xs font-semibold text-center ${
                  active
                    ? 'bg-sky-500/20 border-sky-400 text-white'
                    : 'bg-slate-900/70 border-slate-800 text-slate-400'
                }`}
              >
                {step.label}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (slideIndex === 1) {
    return (
      <section className="slide-container">
        <SlideHeader
          kicker="Classroom Setup · Step 1"
          title={t('u_1_title')}
          time="1 Min"
        />
        <div className="grid grid-cols-2 gap-6 flex-1 items-stretch">
          <div className="rounded-2xl bg-[#111C30] border border-slate-700/80 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-sky-300 mb-3">
                <Tablet className="w-5 h-5" />
                <h3 className="font-display text-xl font-bold text-white">
                  1. Hold Up Your Charged Tablets
                </h3>
              </div>
              <ul className="space-y-3 text-base text-slate-200 leading-relaxed">
                <li>
                  <strong className="text-amber-300">Pair Mode (A &amp; B):</strong> 1 tablet per pair. If a pair has 0 tablets and another has 2, swap seats now.
                </li>
                <li>
                  <strong className="text-indigo-300">Group Mode (A–E):</strong> 1–2 tablets per team of 5.
                </li>
                <li>
                  <strong className="text-emerald-300">No Tablet?</strong> Collect a laminated Offline Visual Card from the teacher desk.
                </li>
              </ul>
            </div>
            <p className="text-xs text-slate-400 pt-4 border-t border-slate-800">
              Join using the 4-digit Room Code on Student View to sync your worksheet live.
            </p>
          </div>

          <div className="rounded-2xl bg-[#11222B] border border-emerald-500/35 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-emerald-300 mb-3">
                <Star className="w-5 h-5" />
                <h3 className="font-display text-xl font-bold text-white">
                  2. How to Earn Class Points (5A – 5E)
                </h3>
              </div>
              <div className="space-y-4 mt-4">
                <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
                  <p className="font-mono text-sm font-bold text-sky-300 mb-1">+1 Point</p>
                  <p className="text-base text-slate-200">{t('u_1_pts1')}</p>
                </div>
                <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4">
                  <p className="font-mono text-sm font-bold text-amber-300 mb-1">+2 Points</p>
                  <p className="text-base text-slate-200">{t('u_1_pts2')}</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400 pt-4 border-t border-slate-800">
              Stars awarded in Teacher Monitor automatically add points to your class scoreboard.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (slideIndex === 2) {
    return (
      <section className="slide-container">
        <SlideHeader
          kicker="Classroom Setup · Step 2"
          title={t('u_2_title')}
          time="Always Ready"
        />
        <div className="flex-1 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-sm text-slate-300 mb-3">
            <Users className="w-4 h-4 text-sky-400" />
            <span>Use the Mode switcher above to spotlight today’s grouping structure.</span>
          </div>
          <ModeCardsRow
            groupingMode={groupingMode}
            solo={
              <ul className="space-y-2.5 list-disc pl-5">
                <li>Complete every section independently on your worksheet.</li>
                <li>Use your tablet or look at the main board for visual clues.</li>
                <li>Finish early to unlock your lesson Bonus Mission.</li>
              </ul>
            }
            pair={
              <ul className="space-y-2.5 list-disc pl-5">
                <li>
                  <strong className="text-amber-300">Student A (Tech &amp; Speaker 1):</strong> Manages the shared tablet, checks visuals/Word Bank, reads first half.
                </li>
                <li>
                  <strong className="text-amber-300">Student B (Scribe &amp; Speaker 2):</strong> Types/writes answers, checks grammar, reads second half.
                </li>
              </ul>
            }
            group={
              <ul className="space-y-1.5 list-disc pl-5">
                <li><strong className="text-indigo-300">A (Captain):</strong> Timekeeper &amp; Star check</li>
                <li><strong className="text-indigo-300">B (Tech):</strong> Controls tablet &amp; maps</li>
                <li><strong className="text-indigo-300">C (Scribe):</strong> Writes final team answers</li>
                <li><strong className="text-indigo-300">D (Designer):</strong> Sketches &amp; checks grammar</li>
                <li><strong className="text-indigo-300">E (Spokesperson):</strong> Presents pitch</li>
              </ul>
            }
          />
        </div>
      </section>
    );
  }

  if (slideIndex === 3) {
    const rows = [
      {
        stars: '5 Stars',
        tag: 'Superstar Citizen',
        color: 'text-amber-300',
        desc: 'Completed all sections, used 3 or more Word Bank words accurately in full sentences, and worked cooperatively in your mode.',
      },
      {
        stars: '4 Stars',
        tag: 'Great Progress',
        color: 'text-sky-300',
        desc: 'Completed all sections and used 1–2 Word Bank words in clear, accurate sentences.',
      },
      {
        stars: '3 Stars',
        tag: 'Solid Foundation',
        color: 'text-emerald-300',
        desc: 'Completed the main task using Guided Track sentence frames with partner or teacher support.',
      },
    ];
    return (
      <section className="slide-container">
        <SlideHeader
          kicker="Success Criteria"
          title={t('u_3_title')}
          time="Target Check"
        />
        <div className="flex-1 flex flex-col justify-center space-y-4">
          {rows.map((r) => (
            <div
              key={r.stars}
              className="rounded-xl bg-[#111C30] border border-slate-800 p-5 flex items-center gap-6"
            >
              <div className="w-44 shrink-0">
                <p className={`font-display text-2xl font-bold ${r.color}`}>{r.stars}</p>
                <p className="text-xs font-medium text-slate-400 mt-0.5">{r.tag}</p>
              </div>
              <p className="text-lg text-slate-100 leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // LESSON 1 (slides 4..10)
  if (lessonId === 'l1') {
    switch (slideIndex) {
      case 4:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 1 · Movement Warm-Up" title={t('l1_4_title')} time="3 Mins" />
            <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-4 mb-5 text-base text-slate-100">
              {t('l1_4_prompt')}
            </div>
            <div className="grid grid-cols-2 gap-4 flex-1">
              {[
                '1. Rowing a wooden fishing boat in the Yau Ma Tei Typhoon Shelter!',
                '2. Carrying heavy wooden crates of fruit at the 1913 Fruit Market!',
                '3. Praying for calm seas and safe weather at Tin Hau Temple!',
                '4. Freeze like a traditional 4-storey brick shophouse (Tong Lau)!',
              ].map((scene) => (
                <div
                  key={scene}
                  className="rounded-xl bg-[#111C30] border border-slate-800 p-5 flex items-center text-lg font-medium text-slate-100 leading-snug"
                >
                  {scene}
                </div>
              ))}
            </div>
          </section>
        );

      case 5:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 1 · Flipped Learning Check" title={t('l1_5_title')} time="4 Mins" />
            <div className="grid grid-cols-[1.3fr_0.9fr] gap-5 items-stretch mb-2">
              <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-sky-400 mb-2">Quick Question</p>
                  <p className="text-xl text-white font-medium leading-relaxed">{t('l1_5_q')}</p>
                </div>
                <div className="mt-4 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => toggleReveal('l1_quiz')}
                    className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    {revealed['l1_quiz'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    <span>{revealed['l1_quiz'] ? 'Hide Answer' : 'Show Answer'}</span>
                  </button>
                  {revealed['l1_quiz'] && (
                    <p className="text-base font-bold text-emerald-300 anim-pop">{t('l1_5_a')}</p>
                  )}
                </div>
              </div>
              <OldLandmarksSvg className="w-full h-full min-h-[170px]" />
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Hold up 1, 2, or 3 fingers to vote for the correct photo on screen."
              pair={<span><strong className="text-amber-300">A</strong> opens the landmark photo on the tablet; <strong className="text-amber-300">B</strong> explains one visual clue.</span>}
              group={<span><strong className="text-indigo-300">B</strong> shows the photo; <strong className="text-indigo-300">A–E</strong> vote together and <strong className="text-indigo-300">E</strong> announces why it is historic.</span>}
            />
          </section>
        );

      case 6:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · 1. SPARK"
              title={t('l1_6_title')}
              time="5 Mins"
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
              {t('l1_6_prompt')}
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              pairSubtitle="Rally Robin"
              groupSubtitle="Roundtable"
              solo="Write or sketch 3 local places in Section 1 (SPARK) on Worksheet 1."
              pair={<span><strong className="text-amber-300">A</strong> names Place 1 &amp; 3 (checks English spelling); <strong className="text-amber-300">B</strong> names Place 2 and writes/sketches all 3.</span>}
              group={<span><strong className="text-indigo-300">A, B, C, D</strong> each name 1 place; <strong className="text-indigo-300">E</strong> picks the top 3 for <strong className="text-indigo-300">C</strong> to record.</span>}
            />
          </section>
        );

      case 7: {
        const clozes = [
          { id: 'c1', masked: '1. T _ m _ l e', hint: 'Tin Hau ______ (fishermen prayed here)', ans: 'Temple' },
          { id: 'c2', masked: '2. T _ p h _ _ n  S _ _ l t _ r', hint: 'Where boat families lived on wooden junks', ans: 'Typhoon Shelter' },
          { id: 'c3', masked: '3. F _ _ i t  M _ _ k _ t', hint: 'Historic red-brick market built in 1913', ans: 'Fruit Market' },
          { id: 'c4', masked: '4. S _ _ p h _ _ s _ s', hint: 'Tong Lau buildings with shops downstairs', ans: 'Shophouses' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · 2. DISCOVER (Part A)"
              title={t('l1_7_title')}
              time="7 Mins"
              action={worksheetBtn}
            />
            <div className="grid grid-cols-2 gap-3.5">
              {clozes.map((c) => {
                const shown = Boolean(revealed[c.id]);
                return (
                  <div
                    key={c.id}
                    className="rounded-xl bg-[#111C30] border border-slate-700/80 p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-lg font-bold text-amber-300 tracking-wide">
                        {shown ? c.ans : c.masked}
                      </p>
                      <p className="text-xs text-slate-300 mt-1">{c.hint}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleReveal(c.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                        shown
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                          : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      }`}
                    >
                      {shown ? 'Hide' : 'Reveal'}
                    </button>
                  </div>
                );
              })}
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Fill in items 1–4 on Worksheet 1 using the clues on the board."
              pair={<span><strong className="text-amber-300">A</strong> checks each visual clue on the tablet; <strong className="text-amber-300">B</strong> types the complete words.</span>}
              group={<span><strong className="text-indigo-300">B</strong> shows clues; <strong className="text-indigo-300">A</strong> solves Q1, <strong className="text-indigo-300">D</strong> Q2, <strong className="text-indigo-300">E</strong> Q3–4, <strong className="text-indigo-300">C</strong> writes.</span>}
            />
          </section>
        );
      }

      case 8: {
        const tfItems = [
          { id: 'tf1', text: '1. In the past, many families in Yaumati lived and worked on wooden boats.', ans: 'True' },
          { id: 'tf2', text: '2. Old Yaumati had an MTR station and tall glass skyscrapers everywhere.', ans: 'False' },
          { id: 'tf3', text: '3. People used to buy jade and fresh fruit in traditional street markets.', ans: 'True' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · 2. DISCOVER (Part B)"
              title={t('l1_8_title')}
              time="8 Mins"
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#0F2429] border border-emerald-500/35 p-4 mb-3.5 text-sm text-slate-100 space-y-1">
              <p className="font-semibold text-emerald-300">Language Focus — Past Simple</p>
              <p>
                • In the past, Yaumati <strong className="text-sky-300">had</strong> a busy typhoon shelter. &nbsp;|&nbsp; There <strong className="text-sky-300">were</strong> many wooden boats. &nbsp;|&nbsp; People <strong className="text-sky-300">used to</strong> live on boats.
              </p>
            </div>
            <div className="space-y-2.5">
              {tfItems.map((item) => {
                const shown = Boolean(revealed[item.id]);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#111C30] border border-slate-800 px-4 py-2.5 flex items-center justify-between gap-4"
                  >
                    <p className="text-base text-slate-100">{item.text}</p>
                    <button
                      type="button"
                      onClick={() => toggleReveal(item.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                        shown
                          ? item.ans === 'True'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-400/50'
                          : 'bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700'
                      }`}
                    >
                      {shown ? item.ans : 'Check Answer'}
                    </button>
                  </div>
                );
              })}
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Select True or False for all 3 statements on Worksheet 1."
              pair={<span><strong className="text-amber-300">A</strong> reads each sentence aloud; <strong className="text-amber-300">B</strong> selects True/False and corrects #2 orally.</span>}
              group={<span><strong className="text-indigo-300">E</strong> leads thumbs vote; <strong className="text-indigo-300">D</strong> checks past verbs; <strong className="text-indigo-300">C</strong> submits answers.</span>}
            />
          </section>
        );
      }

      case 9:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · 4. BIG CHALLENGE"
              title={t('l1_9_title')}
              time="12 Mins"
              action={worksheetBtn}
            />
            <p className="text-base text-slate-200 mb-2">{t('l1_9_task')}</p>
            <WordBankColumns
              columns={[
                { title: 'Historical Places', words: ['typhoon shelter', 'shophouses', 'fruit market', 'temple'] },
                { title: 'Past Actions', words: ['lived', 'fished', 'traded', 'used to'] },
                { title: 'Describing & Values', words: ['traditional', 'crowded', 'hard-working', 'grateful', 'heritage'] },
              ]}
            />
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Write your paragraph independently and tick at least 3 Word Bank words."
              pair={<span><strong className="text-amber-300">A</strong> selects 3 Word Bank words and suggests ideas; <strong className="text-amber-300">B</strong> writes and checks past verbs.</span>}
              group={<span><strong className="text-indigo-300">A</strong> (place), <strong className="text-indigo-300">B</strong> (buildings), <strong className="text-indigo-300">D</strong> (jobs), <strong className="text-indigo-300">E</strong> (gratitude) each suggest 1 line; <strong className="text-indigo-300">C</strong> writes.</span>}
            />
          </section>
        );

      case 10:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 1 · Share & Exit Ticket" title={t('l1_10_title')} time="4 Mins" />
            <div className="flex-1 flex flex-col justify-center gap-5">
              <div className="rounded-2xl bg-[#182133] border border-amber-400/40 p-6">
                <p className="text-xs font-bold text-amber-300 mb-2">Share Time · +2 Class Points</p>
                <p className="text-xl text-white font-medium leading-relaxed">
                  2–3 pairs, groups, or solo volunteers read their Old Yaumati paragraph aloud!
                </p>
              </div>
              <div className="rounded-2xl bg-[#111C30] border border-sky-400/35 p-6">
                <p className="text-xs font-bold text-sky-300 mb-2">Exit Ticket</p>
                <p className="text-xl text-slate-100 font-medium leading-relaxed">
                  Turn to your partner or teacher and finish this sentence aloud:
                </p>
                <p className="mt-3 font-display text-2xl text-emerald-300">{t('l1_10_exit')}</p>
              </div>
            </div>
          </section>
        );
    }
  }

  // LESSON 2 (slides 4..10)
  if (lessonId === 'l2') {
    switch (slideIndex) {
      case 4: {
        const items = [
          { id: 'cs1', text: '1. Riding the MTR train to Yau Ma Tei Station!', ans: 'STOMP · Present' },
          { id: 'cs2', text: '2. Living on a wooden boat in the typhoon shelter!', ans: 'CLAP · Past' },
          { id: 'cs3', text: '3. Watching a film at Broadway Cinematheque!', ans: 'STOMP · Present' },
          { id: 'cs4', text: '4. Selling fruit from wooden handcarts in 1913!', ans: 'CLAP · Past' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 2 · Movement Warm-Up" title={t('l2_4_title')} time="3 Mins" />
            <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-4 mb-4 text-base text-slate-100">
              {t('l2_4_prompt')}
            </div>
            <div className="space-y-3 flex-1">
              {items.map((item) => {
                const shown = Boolean(revealed[item.id]);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#111C30] border border-slate-800 px-5 py-3.5 flex items-center justify-between gap-4"
                  >
                    <span className="text-lg text-slate-100 font-medium">{item.text}</span>
                    <button
                      type="button"
                      onClick={() => toggleReveal(item.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                        shown
                          ? item.ans.includes('CLAP')
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50'
                            : 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                      }`}
                    >
                      {shown ? item.ans : 'Reveal Action'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 5:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 2 · Flipped Learning Check" title={t('l2_5_title')} time="4 Mins" />
            <div className="grid grid-cols-[1.2fr_1fr] gap-5 items-stretch mb-2">
              <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 flex flex-col justify-center">
                <p className="text-xs font-semibold text-sky-400 mb-2">1960 vs. 2026 Comparison</p>
                <p className="text-xl text-white font-medium leading-relaxed">{t('l2_5_prompt')}</p>
              </div>
              <ThenVsNowSvg className="w-full h-full min-h-[170px]" />
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Raise your hand to share one big difference you notice."
              pair={<span><strong className="text-amber-300">A</strong> points to 1960 on the tablet; <strong className="text-amber-300">B</strong> points to 2026 and names one change.</span>}
              group={<span><strong className="text-indigo-300">B</strong> zooms into both scenes; <strong className="text-indigo-300">A–E</strong> agree on the biggest change for <strong className="text-indigo-300">E</strong> to share.</span>}
            />
          </section>
        );

      case 6:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · 1. SPARK"
              title={t('l2_6_title')}
              time="5 Mins"
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
              Think about the streets around our school today. Record <strong className="text-amber-300">2 great features (Stars)</strong> and <strong className="text-rose-300">1 street problem</strong> our neighbourhood needs to fix.
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              pairSubtitle="Street Audit"
              groupSubtitle="5-Voice Vote"
              solo="Write 2 Stars and 1 Problem in Section 1 (SPARK) on Worksheet 2."
              pair={<span><strong className="text-amber-300">A</strong> names 2 Stars near school; <strong className="text-amber-300">B</strong> spots 1 street problem (narrow pavement, traffic) and writes all 3.</span>}
              group={<span><strong className="text-indigo-300">A, B, C</strong> each name 1 good thing; <strong className="text-indigo-300">D, E</strong> name 1 problem; vote on top 2 Stars + 1 Problem for <strong className="text-indigo-300">C</strong> to write.</span>}
            />
          </section>
        );

      case 7:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · 2. DISCOVER (Part A)"
              title={t('l2_7_title')}
              time="7 Mins"
              action={worksheetBtn}
            />
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div className="rounded-xl bg-[#192030] border border-amber-400/35 p-4">
                <p className="text-xs font-bold text-amber-300 mb-1.5">In the Past (1960)</p>
                <p className="text-base text-slate-100 leading-relaxed">
                  In the past, there <strong className="text-amber-300">were</strong> low shophouses, and people <strong className="text-amber-300">travelled</strong> by wooden boats.
                </p>
              </div>
              <div className="rounded-xl bg-[#0F2429] border border-emerald-400/35 p-4">
                <p className="text-xs font-bold text-emerald-300 mb-1.5">Today (2026)</p>
                <p className="text-base text-slate-100 leading-relaxed">
                  Now, there <strong className="text-emerald-300">are</strong> tall skyscrapers, and people <strong className="text-emerald-300">travel</strong> by MTR and buses.
                </p>
              </div>
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Complete all 3 comparison rows (Transport, Buildings, Streets) on Worksheet 2."
              pair={<span><strong className="text-amber-300">A</strong> reads the Past half aloud; <strong className="text-amber-300">B</strong> fills in and reads the Present half.</span>}
              group={<span><strong className="text-indigo-300">B</strong> displays clues; <strong className="text-indigo-300">A</strong> solves Row 1, <strong className="text-indigo-300">D</strong> Row 2, <strong className="text-indigo-300">E</strong> Row 3, <strong className="text-indigo-300">C</strong> records.</span>}
            />
          </section>
        );

      case 8: {
        const scenes = [
          { id: 's1', text: 'Scene 1: Cardboard boxes blocking a narrow sidewalk outside a shop.', verdict: 'Needs Improvement' },
          { id: 's2', text: 'Scene 2: Shaded benches and trees near Temple Square for elderly neighbours.', verdict: 'Fair & Safe' },
          { id: 's3', text: 'Scene 3: Steep footbridge stairs with no ramp or elevator.', verdict: 'Needs Improvement' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · 2. DISCOVER (Part B)"
              title={t('l2_8_title')}
              time="8 Mins"
              action={worksheetBtn}
            />
            <p className="text-sm text-amber-300 font-semibold mb-3">
              Values Check (Care &amp; Justice): Is Yaumati fair and safe for elderly neighbours, wheelchair users, and children?
            </p>
            <div className="space-y-2.5">
              {scenes.map((sc) => {
                const shown = Boolean(revealed[sc.id]);
                return (
                  <div
                    key={sc.id}
                    className="rounded-xl bg-[#111C30] border border-slate-800 px-4 py-3 flex items-center justify-between gap-4"
                  >
                    <p className="text-base text-slate-100">{sc.text}</p>
                    <button
                      type="button"
                      onClick={() => toggleReveal(sc.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                        shown
                          ? sc.verdict === 'Fair & Safe'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-400/50'
                          : 'bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700'
                      }`}
                    >
                      {shown ? sc.verdict : 'Reveal Verdict'}
                    </button>
                  </div>
                );
              })}
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Select your fairness rating for Scenes 1–3 on Worksheet 2."
              pair={<span><strong className="text-amber-300">A</strong> describes each scene; <strong className="text-amber-300">B</strong> selects the rating and names who needs help.</span>}
              group={<span><strong className="text-indigo-300">A &amp; D</strong> judge Scene 1; <strong className="text-indigo-300">B &amp; E</strong> judge Scenes 2–3; <strong className="text-indigo-300">C</strong> submits ratings.</span>}
            />
          </section>
        );
      }

      case 9:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · 4. BIG CHALLENGE"
              title={t('l2_9_title')}
              time="12 Mins"
              action={worksheetBtn}
            />
            <p className="text-base text-slate-200 mb-2">
              Compare Yaumati in the past and today, and explain one local problem our community should improve.
            </p>
            <WordBankColumns
              columns={[
                { title: 'Then vs. Now', words: ['in the past', 'now', 'modern', 'convenient', 'MTR station'] },
                { title: 'Street Problems', words: ['heavy traffic', 'narrow pavement', 'noisy', 'steep stairs'] },
                { title: 'People & Values', words: ['elderly neighbours', 'safe', 'fair', 'accessible', 'improve'] },
              ]}
            />
            <ModeCardsRow
              groupingMode={groupingMode}
              pairSubtitle="Pass-the-Pen"
              groupSubtitle="Split Draft"
              solo="Write your 4 comparison sentences independently and tick 3 Word Bank words."
              pair={<span><strong className="text-amber-300">A</strong> writes Sentences 1–2 (Past vs. Present); <strong className="text-amber-300">B</strong> writes Sentences 3–4 (Problem &amp; Who It Affects).</span>}
              group={<span><strong className="text-indigo-300">A+B</strong> draft Past vs. Present; <strong className="text-indigo-300">D+E</strong> draft Problem &amp; Impact; <strong className="text-indigo-300">C</strong> combines &amp; edits.</span>}
            />
          </section>
        );

      case 10:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 2 · Share & Exit Ticket" title={t('l2_10_title')} time="4 Mins" />
            <div className="flex-1 flex flex-col justify-center gap-5">
              <div className="rounded-2xl bg-[#182133] border border-amber-400/40 p-6">
                <p className="text-xs font-bold text-amber-300 mb-2">Share Time · +2 Class Points</p>
                <p className="text-xl text-white font-medium">
                  Share one street problem you noticed in Yaumati and who it affects!
                </p>
              </div>
              <div className="rounded-2xl bg-[#111C30] border border-sky-400/35 p-6">
                <p className="text-xs font-bold text-sky-300 mb-2">Exit Ticket</p>
                <p className="font-display text-2xl text-emerald-300 leading-relaxed">{t('l2_10_exit')}</p>
              </div>
            </div>
          </section>
        );
    }
  }

  // LESSON 3 (slides 4..9)
  if (lessonId === 'l3') {
    switch (slideIndex) {
      case 4:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 3 · Movement Warm-Up" title={t('l3_4_title')} time="3 Mins" />
            <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-4 mb-5 text-base text-slate-100">
              Empathy Role-Play! Move slowly in place and imagine how different neighbours experience Yaumati’s busy streets:
            </div>
            <div className="grid grid-cols-2 gap-4 flex-1">
              {[
                '1. Pushing a heavy fruit trolley up a bumpy sidewalk!',
                '2. Walking slowly with a walking stick past crowded shop boxes!',
                '3. Carrying a heavy schoolbag across a busy zebra crossing!',
                '4. Giving your seat or holding a door open with a warm smile!',
              ].map((s) => (
                <div
                  key={s}
                  className="rounded-xl bg-[#111C30] border border-slate-800 p-5 flex items-center text-lg font-medium text-slate-100"
                >
                  {s}
                </div>
              ))}
            </div>
          </section>
        );

      case 5:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 3 · Flipped Learning Check" title={t('l3_5_title')} time="4 Mins" />
            <div className="grid grid-cols-[1.25fr_1fr] gap-5 items-stretch mb-2">
              <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-sky-400 mb-2">Quick Question</p>
                  <p className="text-xl text-white font-medium leading-relaxed">{t('l3_5_q')}</p>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => toggleReveal('l3_quiz')}
                    className="self-start px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    {revealed['l3_quiz'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    <span>{revealed['l3_quiz'] ? 'Hide Answer' : 'Show Answer'}</span>
                  </button>
                  {revealed['l3_quiz'] && (
                    <p className="text-sm font-semibold text-emerald-300 anim-pop">{t('l3_5_a')}</p>
                  )}
                </div>
              </div>
              <CommunityVoicesSvg className="w-full h-full min-h-[175px]" />
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Share one way neighbours can help Grandma Chan feel safe."
              pair={<span><strong className="text-amber-300">A</strong> reads Grandma Chan’s quote; <strong className="text-amber-300">B</strong> suggests one caring action.</span>}
              group={<span><strong className="text-indigo-300">B</strong> displays the 3 resident profiles; <strong className="text-indigo-300">A–E</strong> pick who needs urgent help and <strong className="text-indigo-300">E</strong> explains why.</span>}
            />
          </section>
        );

      case 6:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · 1. SPARK"
              title={t('l3_6_title')}
              time="5 Mins"
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
              Think about everyone who lives, works, or studies in Yaumati. List <strong className="text-sky-300">3 groups of neighbours</strong> who need safe, caring streets.
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Write 3 neighbour groups in Section 1 (SPARK) on Worksheet 3."
              pair={<span><strong className="text-amber-300">A</strong> names Group 1 &amp; 3; <strong className="text-amber-300">B</strong> names Group 2 and writes all 3 on Worksheet 3.</span>}
              group={<span><strong className="text-indigo-300">A–E</strong> each suggest 1 group around the table; <strong className="text-indigo-300">C</strong> writes the top 3.</span>}
            />
          </section>
        );

      case 7:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · 2. DISCOVER"
              title={t('l3_7_title')}
              time="10 Mins"
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#0F2429] border border-emerald-500/35 p-4 mb-3.5 space-y-1.5 text-base text-slate-100">
              <p className="text-xs font-bold text-emerald-300">Language Focus — Should / Can + Purpose</p>
              <p>
                • Shopkeepers <strong className="text-sky-300">should</strong> keep the pavement clear <strong className="text-amber-300">so that</strong> elderly neighbours can walk safely.
              </p>
              <p>
                • Drivers <strong className="text-sky-300">should</strong> slow down near our school crossing.
              </p>
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Complete all 3 neighbour solutions (Grandma Chan, Uncle Lee, Mei-Ling) on Worksheet 3."
              pair={<span><strong className="text-amber-300">A</strong> reads each resident’s problem; <strong className="text-amber-300">B</strong> writes the should / can solution.</span>}
              group={<span><strong className="text-indigo-300">A</strong> solves Grandma Chan, <strong className="text-indigo-300">D</strong> solves Uncle Lee, <strong className="text-indigo-300">E</strong> solves Mei-Ling; <strong className="text-indigo-300">C</strong> records all 3.</span>}
            />
          </section>
        );

      case 8:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · 4. BIG CHALLENGE"
              title={t('l3_8_title')}
              time="12 Mins"
              action={worksheetBtn}
            />
            <p className="text-base text-slate-200 mb-2">
              Write a <strong className="text-white">Community Care Pledge</strong> explaining who needs help in Yaumati and what we should do to show empathy and respect.
            </p>
            <WordBankColumns
              columns={[
                { title: 'Neighbours', words: ['elderly residents', 'wheelchair users', 'shopkeepers', 'students'] },
                { title: 'Action Verbs', words: ['should keep clear', 'should slow down', 'can plant', 'can share'] },
                { title: 'Values & Results', words: ['empathy', 'kindness', 'shaded', 'safe', 'welcoming', 'respect'] },
              ]}
            />
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Write your 4-sentence pledge independently and tick 3 Word Bank words."
              pair={<span><strong className="text-amber-300">A</strong> drafts Sentences 1–2 (neighbour &amp; problem); <strong className="text-amber-300">B</strong> drafts Sentences 3–4 (action &amp; result).</span>}
              group={<span><strong className="text-indigo-300">A, B, D, E</strong> each contribute one pledge sentence; <strong className="text-indigo-300">C</strong> writes and checks grammar.</span>}
            />
          </section>
        );

      case 9:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 3 · Share & Exit Ticket" title={t('l3_9_title')} time="4 Mins" />
            <div className="flex-1 flex flex-col justify-center gap-5">
              <div className="rounded-2xl bg-[#182133] border border-amber-400/40 p-6">
                <p className="text-xs font-bold text-amber-300 mb-2">Share Time · +2 Class Points</p>
                <p className="text-xl text-white font-medium">
                  Invite 2–3 pairs or groups to read their Community Care Pledge aloud!
                </p>
              </div>
              <div className="rounded-2xl bg-[#16192E] border border-indigo-400/40 p-6">
                <p className="text-xs font-bold text-indigo-300 mb-2">Preview of Lesson 4</p>
                <p className="text-xl text-slate-100 leading-relaxed">
                  Next lesson, you become <strong className="text-sky-300">Urban Designers for Yaumati 2050</strong>—turning today’s caring ideas into real futuristic upgrades!
                </p>
              </div>
            </div>
          </section>
        );
    }
  }

  // LESSON 4 (slides 4..9)
  if (lessonId === 'l4') {
    switch (slideIndex) {
      case 4:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 4 · Movement Warm-Up" title={t('l4_4_title')} time="3 Mins" />
            <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-4 mb-5 text-base text-slate-100">
              Imagine it is the year 2050! Stand up and act out our future green and caring neighbourhood:
            </div>
            <div className="grid grid-cols-2 gap-4 flex-1">
              {[
                '1. Walking through a cool rooftop garden above Temple Street!',
                '2. Helping an elderly neighbour onto a smooth solar-powered street lift!',
                '3. Turning recycled plastic into smart shaded park benches!',
                '4. Taking a photo outside the Yaumati Heritage Museum!',
              ].map((s) => (
                <div
                  key={s}
                  className="rounded-xl bg-[#111C30] border border-slate-800 p-5 flex items-center text-lg font-medium text-slate-100"
                >
                  {s}
                </div>
              ))}
            </div>
          </section>
        );

      case 5:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 4 · Flipped Learning Check" title={t('l4_5_title')} time="4 Mins" />
            <div className="grid grid-cols-[1.25fr_1fr] gap-5 items-stretch mb-2">
              <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 flex flex-col justify-center space-y-3">
                <p className="text-lg font-semibold text-white">
                  Which future upgrade would help Yaumati’s hot, crowded streets the most?
                </p>
                <div className="space-y-2 text-base text-slate-200">
                  <p><strong className="text-emerald-300">1.</strong> Vertical Forest &amp; Rooftop Gardens</p>
                  <p><strong className="text-sky-300">2.</strong> Car-Free Green Pedestrian Zones</p>
                  <p><strong className="text-amber-300">3.</strong> Solar Walkways &amp; Elderly Street Lifts</p>
                </div>
              </div>
              <Tech2050Svg className="w-full h-full min-h-[175px]" />
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Hold up 1, 2, or 3 fingers and share one reason."
              pair={<span><strong className="text-amber-300">A</strong> picks an idea on the tablet; <strong className="text-amber-300">B</strong> explains how it helps Yaumati residents.</span>}
              group={<span><strong className="text-indigo-300">B</strong> shows the 3 options; <strong className="text-indigo-300">A–E</strong> vote and <strong className="text-indigo-300">E</strong> explains the team’s choice.</span>}
            />
          </section>
        );

      case 6:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · 1. SPARK"
              title={t('l4_6_title')}
              time="5 Mins"
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
              Imagine Yaumati 25 years from now. Write <strong className="text-sky-300">3 futuristic wishes</strong> in Section 1 of Worksheet 4.
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              pairSubtitle="Think-Pair-Write"
              groupSubtitle="Rapid Brainstorm"
              solo="Write 3 futuristic wishes in the SPARK section of Worksheet 4."
              pair={<span><strong className="text-amber-300">A</strong> names 3 futuristic wishes; <strong className="text-amber-300">B</strong> writes them down on the shared worksheet.</span>}
              group={<span><strong className="text-indigo-300">A–E</strong> each pitch 1 wish in 10 seconds; <strong className="text-indigo-300">A</strong> leads a vote on the top 3 for <strong className="text-indigo-300">C</strong> to write.</span>}
            />
          </section>
        );

      case 7:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · 2. DISCOVER"
              title={t('l4_7_title')}
              time="12 Mins"
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-4 mb-2 space-y-2 text-sm text-slate-100">
              <p className="text-base">
                Choose <strong className="text-sky-300">1 local spot</strong> (Temple Street · Fruit Market · Outside Our School · Yau Ma Tei Park) and design <strong className="text-amber-300">3 upgrades</strong> using <code className="font-mono text-emerald-300">If we build/add..., then...</code>
              </p>
              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="rounded-lg bg-slate-900/90 border border-emerald-500/30 p-2.5">
                  <strong className="text-emerald-300">1. Green / Eco</strong>
                  <p className="text-xs text-slate-300 mt-0.5">Rooftop gardens, solar lights, vertical forests</p>
                </div>
                <div className="rounded-lg bg-slate-900/90 border border-sky-500/30 p-2.5">
                  <strong className="text-sky-300">2. Caring / Inclusive</strong>
                  <p className="text-xs text-slate-300 mt-0.5">Street elevators, wide ramps, shaded benches</p>
                </div>
                <div className="rounded-lg bg-slate-900/90 border border-amber-500/30 p-2.5">
                  <strong className="text-amber-300">3. Heritage / Culture</strong>
                  <p className="text-xs text-slate-300 mt-0.5">Heritage museum, youth art &amp; reading hub</p>
                </div>
              </div>
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              pairSubtitle="Design Duo"
              groupSubtitle="Station Blueprint"
              solo="Draw/stamp your design and complete the 3 First Conditional plans on Worksheet 4."
              pair={<span><strong className="text-amber-300">A</strong> checks map &amp; Word Bank; <strong className="text-amber-300">B</strong> draws the blueprint and writes the 3 plans.</span>}
              group={<span><strong className="text-indigo-300">B</strong> opens map; <strong className="text-indigo-300">D</strong> draws blueprint; <strong className="text-indigo-300">A</strong> plans Eco, <strong className="text-indigo-300">E</strong> Caring, <strong className="text-indigo-300">C</strong> writes all 3 sentences.</span>}
            />
          </section>
        );

      case 8:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · 4. BIG CHALLENGE"
              title={t('l4_8_title')}
              time="12 Mins"
              action={worksheetBtn}
            />
            <p className="text-base text-slate-200 mb-2">
              Write your 2050 Yaumati pitch script using future modals (<strong className="text-sky-300">will, could, might</strong>): what you will build, who it helps, and how it protects our heritage.
            </p>
            <WordBankColumns
              columns={[
                { title: '2050 Tech & Eco', words: ['rooftop garden', 'solar lights', 'vertical forest', 'pedestrian zone'] },
                { title: 'Caring & Heritage', words: ['street elevator', 'wide ramp', 'heritage museum', 'community hub'] },
                { title: 'Future Modals & Values', words: ['will', 'could', 'might', 'eco-friendly', 'inclusive', 'proud'] },
              ]}
            />
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Write your 4-sentence pitch script on Worksheet 4."
              pair={<span><strong className="text-amber-300">A</strong> writes Sentences 1–2 (vision &amp; upgrade); <strong className="text-amber-300">B</strong> writes Sentences 3–4 (who it helps &amp; heritage).</span>}
              group={<span><strong className="text-indigo-300">C</strong> writes as <strong className="text-indigo-300">E</strong> (intro), <strong className="text-indigo-300">A</strong> (Eco), <strong className="text-indigo-300">D</strong> (Caring), and <strong className="text-indigo-300">B</strong> (Heritage) craft each line.</span>}
            />
          </section>
        );

      case 9:
        return (
          <section className="slide-container">
            <SlideHeader kicker="Lesson 4 · Blueprint Check" title={t('l4_9_title')} time="3 Mins" />
            <div className="flex-1 flex flex-col justify-center">
              <div className="rounded-2xl bg-[#0F2429] border border-emerald-400/40 p-7 space-y-4">
                <div className="flex items-center gap-2.5 text-emerald-300">
                  <CheckCircle2 className="w-6 h-6" />
                  <h3 className="font-display text-2xl font-bold text-white">Before Lesson 5 Showcase</h3>
                </div>
                <ul className="space-y-3 text-lg text-slate-100 list-disc pl-6">
                  <li>Your 2050 Blueprint has clear English labels (Eco, Caring &amp; Heritage).</li>
                  <li>You ticked and used at least <strong>3 Word Bank words</strong> in your pitch script.</li>
                  <li>Every team member’s name and role is recorded at the top of Worksheet 4.</li>
                </ul>
              </div>
            </div>
          </section>
        );
    }
  }

  // LESSON 5 (slides 4..8)
  switch (slideIndex) {
    case 4:
      return (
        <section className="slide-container">
          <SlideHeader kicker="Lesson 5 · Movement & Voice Warm-Up" title={t('l5_4_title')} time="3 Mins" />
          <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-4 mb-5 text-base text-slate-100">
            Stand tall like a 2050 City Architect! Practice our 3 Golden Presentation Rules together:
          </div>
          <div className="grid grid-cols-3 gap-5 flex-1">
            {[
              { num: 'Rule 1', title: 'Screens Down', desc: 'Keep tablets flat on the desk while classmates are presenting.' },
              { num: 'Rule 2', title: 'Big Voice & Eye Contact', desc: 'Project your voice clearly to the back row of the classroom.' },
              { num: 'Rule 3', title: 'Show Your Blueprint', desc: 'Point clearly to your Eco, Caring, and Heritage features.' },
            ].map((rule) => (
              <div key={rule.num} className="rounded-2xl bg-[#111C30] border border-slate-800 p-6 flex flex-col justify-center">
                <p className="font-mono text-xs font-bold text-sky-400 mb-2">{rule.num}</p>
                <h3 className="font-display text-2xl font-bold text-white mb-2">{rule.title}</h3>
                <p className="text-base text-slate-300 leading-relaxed">{rule.desc}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case 5:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · 1. SPARK"
            title={t('l5_5_title')}
            time="5 Mins"
            action={worksheetBtn}
          />
          <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
            Open your <strong className="text-sky-300">Lesson 4 Blueprint</strong> and <strong className="text-emerald-300">Worksheet 5</strong>. Rehearse your 60-second spoken pitch quietly once!
          </div>
          <ModeCardsRow
            groupingMode={groupingMode}
            pairSubtitle="Dual-Voice"
            groupSubtitle="Full Team"
            solo="Read your 4-sentence pitch quietly twice and check pronunciation."
            pair={<span><strong className="text-amber-300">A</strong> rehearses Sentences 1–2 (vision &amp; upgrade); <strong className="text-amber-300">B</strong> rehearses Sentences 3–4 (who it helps &amp; heritage).</span>}
            group={<span><strong className="text-indigo-300">E</strong> introduces spot, <strong className="text-indigo-300">A</strong> Eco, <strong className="text-indigo-300">D</strong> Caring, <strong className="text-indigo-300">B</strong> Heritage, <strong className="text-indigo-300">C</strong> displays blueprint.</span>}
          />
        </section>
      );

    case 6:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · 2. DISCOVER"
            title={t('l5_6_title')}
            time="18 Mins"
            action={worksheetBtn}
          />
          <div className="grid grid-cols-2 gap-4 mb-2">
            <div className="rounded-xl bg-[#0F2429] border border-emerald-400/35 p-4">
              <p className="text-xs font-bold text-emerald-300 mb-1">Active Listening Mission</p>
              <p className="text-base text-slate-100">
                Listen to 2 other presentations (or rotate in the Gallery Walk) and write constructive feedback on Worksheet 5.
              </p>
            </div>
            <div className="rounded-xl bg-[#1A2133] border border-amber-400/40 p-4">
              <p className="text-xs font-bold text-amber-300 mb-1">Mandatory Peer Feedback Frame</p>
              <p className="text-base text-white italic">
                “We like [Name / Group]’s idea to build ________ because it will help ________.”
              </p>
            </div>
          </div>
          <ModeCardsRow
            groupingMode={groupingMode}
            solo="Present your pitch and complete 2 peer feedback boxes."
            pair={<span><strong className="text-amber-300">A</strong> writes Feedback 1; <strong className="text-amber-300">B</strong> writes Feedback 2 and shares one aloud for +2 Class Points.</span>}
            group={<span><strong className="text-indigo-300">A &amp; B</strong> agree on Feedback 1; <strong className="text-indigo-300">D &amp; E</strong> agree on Feedback 2; <strong className="text-indigo-300">C</strong> records both.</span>}
          />
        </section>
      );

    case 7:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · 4. BIG CHALLENGE"
            title={t('l5_7_title')}
            time="8 Mins"
            action={worksheetBtn}
          />
          <div className="flex-1 flex flex-col justify-center gap-4">
            {[
              '1. One thing I learned about Old Yaumati is...',
              '2. One way we can care for our neighbours today is...',
              '3. My favourite Yaumati 2050 idea in our class is...',
            ].map((line) => (
              <div
                key={line}
                className="rounded-xl bg-[#111C30] border border-slate-800 px-6 py-5 text-xl font-medium text-slate-100"
              >
                {line}
              </div>
            ))}
          </div>
        </section>
      );

    default:
      return (
        <section className="slide-container">
          <SlideHeader kicker="Lesson 5 · Unit Finale" title={t('l5_8_title')} time="4 Mins" />
          <div className="grid grid-cols-[1.4fr_0.8fr] gap-5 mb-5">
            <FuturisticSkylineSvg className="w-full h-[195px]" />
            <ShowcaseStarSvg className="w-full h-[195px]" />
          </div>
          <div className="rounded-2xl bg-[#182133] border border-amber-400/45 p-6 flex items-center justify-between gap-6 mt-auto">
            <div>
              <p className="text-xs font-bold text-amber-300 mb-1">Congratulations, Primary 5 Future Architects!</p>
              <p className="text-lg text-slate-100 leading-relaxed">
                Check the Class Points scoreboard above and celebrate our winning class and caring designs for Yaumati 2050!
              </p>
            </div>
            <button
              type="button"
              onClick={onCelebrate}
              className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-5 h-5" />
              <span>Celebrate 2050!</span>
            </button>
          </div>
        </section>
      );
  }
};
