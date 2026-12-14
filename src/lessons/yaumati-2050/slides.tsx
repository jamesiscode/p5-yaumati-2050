import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Sparkles,
  Star,
  Tablet,
  Users,
} from 'lucide-react';
import { GroupingMode, LessonId } from '../../shell/types';
import { SoundFX } from '../../shell/soundFx';
import {
  CommunityVoicesSvg,
  FuturisticSkylineSvg,
  OldLandmarksSvg,
  ShowcaseStarSvg,
  Tech2050Svg,
  ThenVsNowSvg,
} from './artwork';
import { FruitWarmUpBoard } from './FruitWarmUpBoard';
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
  onStartTimer?: (seconds: number, label?: string) => void;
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
    <div className="grid grid-cols-3 gap-4 mt-auto pt-3">
      <div
        className={`rounded-xl p-3.5 bg-[#111D2E] border transition-all duration-200 ${dim('solo')} ${ring('solo', 'border-emerald-400 shadow-lg shadow-emerald-500/10')}`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <h4 className="font-display text-sm font-bold text-emerald-400">Solo · Individual</h4>
          <span className="text-[11px] font-mono text-slate-400">1 student</span>
        </div>
        <div className="text-sm text-slate-200 leading-snug">{solo}</div>
      </div>

      <div
        className={`rounded-xl p-3.5 bg-[#181B29] border transition-all duration-200 ${dim('pair')} ${ring('pair', 'border-amber-400 shadow-lg shadow-amber-500/10')}`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <h4 className="font-display text-sm font-bold text-amber-400">
            Pair · A &amp; B{pairSubtitle ? ` · ${pairSubtitle}` : ''}
          </h4>
          <span className="text-[11px] font-mono text-slate-400">1 tablet</span>
        </div>
        <div className="text-sm text-slate-200 leading-snug">{pair}</div>
      </div>

      <div
        className={`rounded-xl p-3.5 bg-[#16192E] border transition-all duration-200 ${dim('group')} ${ring('group', 'border-indigo-400 shadow-lg shadow-indigo-500/10')}`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <h4 className="font-display text-sm font-bold text-indigo-300">
            Group · A–E{groupSubtitle ? ` · ${groupSubtitle}` : ''}
          </h4>
          <span className="text-[11px] font-mono text-slate-400">Team of 5</span>
        </div>
        <div className="text-sm text-slate-200 leading-snug">{group}</div>
      </div>
    </div>
  );
};

const SlideHeader: React.FC<{
  kicker: string;
  title: string;
  time: string;
  timerMins?: number;
  onStartTimer?: (seconds: number, label?: string) => void;
  action?: React.ReactNode;
}> = ({ kicker, title, time, timerMins, onStartTimer, action }) => (
  <div className="flex items-start justify-between gap-6 pb-3.5 mb-4 border-b border-slate-800 shrink-0">
    <div className="space-y-1">
      <p className="text-xs font-semibold text-sky-400 tracking-wide">{kicker}</p>
      <h2 className="font-display text-[30px] font-bold text-white leading-tight [text-wrap:balance]">
        {title}
      </h2>
    </div>
    <div className="flex items-center gap-2.5 shrink-0 pt-1">
      {timerMins && onStartTimer ? (
        <button
          type="button"
          onClick={() => onStartTimer(timerMins * 60, `${timerMins}m · ${title}`)}
          title={`Start ${timerMins}-minute timer`}
          className="px-2.5 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/45 font-mono tabular-nums text-xs font-bold text-amber-300 flex items-center gap-1.5 cursor-pointer"
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{time}</span>
        </button>
      ) : (
        <span className="font-mono tabular-nums text-sm font-semibold text-amber-300">{time}</span>
      )}
      {action}
    </div>
  </div>
);

const WordBankColumns: React.FC<{
  columns: { title: string; words: string[] }[];
}> = ({ columns }) => (
  <div className="grid grid-cols-3 gap-4 my-2">
    {columns.map((col) => (
      <div key={col.title} className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
        <h5 className="text-xs font-bold text-sky-300 pb-1.5 mb-2 border-b border-slate-800">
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
  onStartTimer,
}) => {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selectedTab, setSelectedTab] = useState<number>(0);

  useEffect(() => {
    setRevealed({});
    setSelectedTab(0);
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
      { id: 'l1', label: 'L1 · Old Yaumati (70m)' },
      { id: 'l2', label: 'L2 · 1960 vs. 2026 (70m)' },
      { id: 'l3', label: 'L3 · Caring Neighbours (70m)' },
      { id: 'l4', label: 'L4 · 2050 Blueprint (70m)' },
      { id: 'l5', label: 'L5 · 2050 Showcase (70m)' },
    ];
    return (
      <section className="slide-container">
        <SlideHeader
          kicker={`${schoolName} · Primary 5 NET · 70-Min Double Period`}
          title={t('u_0_title')}
          time="1 Min"
        />
        <FuturisticSkylineSvg className="w-full h-[185px] mb-4" />
        <div className="rounded-xl bg-[#131F35] border border-amber-400/35 p-5 mb-4">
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
          timerMins={1}
          onStartTimer={onStartTimer}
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
              Scan the Room QR Code or enter the 4-digit Room Code on Student View to sync live.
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
        <SlideHeader kicker="Classroom Setup · Step 2" title={t('u_2_title')} time="1 Min" />
        <div className="flex-1 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-sm text-slate-300 mb-3">
            <Users className="w-4 h-4 text-sky-400" />
            <span>Use the Mode switcher above to spotlight today’s grouping structure.</span>
          </div>
          <ModeCardsRow
            groupingMode={groupingMode}
            solo={
              <ul className="space-y-2 list-disc pl-5">
                <li>Complete every section independently on your worksheet.</li>
                <li>Use your tablet or the main board for visual clues.</li>
                <li>Finish early to unlock your lesson Bonus Mission.</li>
              </ul>
            }
            pair={
              <ul className="space-y-2 list-disc pl-5">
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
        <SlideHeader kicker="Success Criteria" title={t('u_3_title')} time="1 Min" />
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

  // ============================================================================
  // LESSON 1 (slides 4..14 — 70 mins total)
  // ============================================================================
  if (lessonId === 'l1') {
    switch (slideIndex) {
      case 4:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · Movement Warm-Up"
              title={t('l1_4_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-4 mb-4 text-base text-slate-100">
              {t('l1_4_prompt')}
            </div>
            <div className="grid grid-cols-2 gap-4 flex-1">
              {[
                '1. Rowing a wooden fishing boat in the Yau Ma Tei Typhoon Shelter!',
                '2. Carrying heavy wooden crates of fruit at the 1913 Fruit Market!',
                '3. Praying for calm seas and safe weather at Tin Hau Temple!',
                '4. Freeze like a traditional 4-storey brick shophouse (Tong Lau)!',
              ].map((scene, idx) => (
                <button
                  key={scene}
                  type="button"
                  onClick={() => toggleReveal(`l1_s4_${idx}`)}
                  className={`rounded-xl border p-5 flex items-center text-left text-lg font-medium transition-all cursor-pointer ${
                    revealed[`l1_s4_${idx}`]
                      ? 'bg-[#172844] border-amber-400 text-amber-200'
                      : 'bg-[#111C30] border-slate-800 text-slate-100 hover:border-sky-400/60'
                  }`}
                >
                  {scene}
                </button>
              ))}
            </div>
          </section>
        );

      case 5:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · WARM UP · Movement Activity"
              title={t('l1_5_title')}
              time="8 Mins"
              timerMins={8}
              onStartTimer={onStartTimer}
            />
            <p className="text-sm text-slate-300 mb-2.5">{t('l1_5_prompt')}</p>
            <FruitWarmUpBoard onReveal={onRevealAnswer} />
          </section>
        );

      case 6:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · Flipped Learning Check"
              title={t('l1_6_title')}
              time="5 Mins"
              timerMins={5}
              onStartTimer={onStartTimer}
            />
            <div className="grid grid-cols-[1.3fr_0.9fr] gap-5 items-stretch mb-2">
              <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-sky-400 mb-2">Quick Historical Clue</p>
                  <p className="text-xl text-white font-medium leading-relaxed">{t('l1_6_q')}</p>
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
                    <p className="text-base font-bold text-emerald-300 anim-pop">{t('l1_6_a')}</p>
                  )}
                </div>
              </div>
              <OldLandmarksSvg className="w-full h-full min-h-[170px]" />
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Hold up 1, 2, or 3 fingers to vote and name one clue you notice."
              pair={<span><strong className="text-amber-300">A</strong> opens the landmark card on the tablet; <strong className="text-amber-300">B</strong> explains one visual clue.</span>}
              group={<span><strong className="text-indigo-300">B</strong> shows the card; <strong className="text-indigo-300">A–E</strong> vote together and <strong className="text-indigo-300">E</strong> announces why it is historic.</span>}
            />
          </section>
        );

      case 7:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · 1. SPARK"
              title={t('l1_7_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
              {t('l1_7_prompt')}
            </div>
            <div className="grid grid-cols-4 gap-3 mb-2">
              {['Fruit Market (Stalls)', 'Tin Hau Temple (Trees)', 'Wet Market / Bakery', 'MTR Exit & Shophouses'].map((idea) => (
                <div key={idea} className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-xs font-semibold text-sky-200 text-center">
                  {idea}
                </div>
              ))}
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              pairSubtitle="Rally Robin"
              groupSubtitle="Roundtable"
              solo="Complete the 3 SPARK frames (Quadrant 1) on Worksheet 1."
              pair={<span><strong className="text-amber-300">A</strong> completes Place 1 (If we visit...); <strong className="text-amber-300">B</strong> completes Place 2 (If we walk past...) and chooses today’s focus place.</span>}
              group={<span><strong className="text-indigo-300">A–D</strong> suggest 2 local places &amp; reasons; <strong className="text-indigo-300">E</strong> picks today’s place; <strong className="text-indigo-300">C</strong> writes Quadrant 1.</span>}
            />
          </section>
        );

      case 8: {
        const landmarks = [
          { id: 'lm1', word: 'Tin Hau Temple', syl: 'Tin Hau · Tem-ple (1876)', fact: 'Fishermen prayed here for calm seas before sailing.' },
          { id: 'lm2', word: 'Typhoon Shelter', syl: 'Ty-phoon · Shel-ter', fact: 'Boat families lived and cooked on wooden junks.' },
          { id: 'lm3', word: 'Fruit Market', syl: 'Fruit · Mar-ket (1913)', fact: 'Red-brick wholesale market bustling before sunrise.' },
          { id: 'lm4', word: 'Shophouses', syl: 'Shop-hou-ses (Tong Lau)', fact: 'Shops downstairs on the street; family homes upstairs.' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · Vocabulary & Phonics Drill"
              title={t('l1_8_title')}
              time="5 Mins"
              timerMins={5}
              onStartTimer={onStartTimer}
            />
            <p className="text-sm text-slate-300 mb-3">
              Tap each landmark card to clap the syllables together and see how Yaumati families used it:
            </p>
            <div className="grid grid-cols-2 gap-4 flex-1">
              {landmarks.map((lm) => {
                const open = Boolean(revealed[lm.id]);
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => toggleReveal(lm.id)}
                    className={`rounded-xl p-5 border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      open ? 'bg-[#12263A] border-emerald-400/60' : 'bg-[#111C30] border-slate-700/80 hover:border-sky-400/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-bold text-white">{lm.word}</span>
                      <span className="font-mono text-xs text-amber-300">{open ? 'Revealed' : 'Tap to Drill'}</span>
                    </div>
                    {open ? (
                      <div className="mt-2 space-y-1 anim-pop">
                        <p className="font-mono text-sm text-sky-300">{lm.syl}</p>
                        <p className="text-sm text-emerald-200">{lm.fact}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 mt-2">Say it aloud with your partner, then tap to check syllable beats.</p>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        );
      }

      case 9: {
        const clozes = [
          { id: 'c1', masked: '1. T _ m _ l e', hint: 'Tin Hau ______ (fishermen prayed here)', ans: 'Temple' },
          { id: 'c2', masked: '2. T _ p h _ _ n  S _ _ l t _ r', hint: 'Where boat families lived on wooden junks', ans: 'Typhoon Shelter' },
          { id: 'c3', masked: '3. F _ _ i t  M _ _ k _ t', hint: 'Historic red-brick market built in 1913', ans: 'Fruit Market' },
          { id: 'c4', masked: '4. S _ _ p h _ _ s _ s', hint: 'Tong Lau buildings with shops downstairs', ans: 'Shophouses' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · 2. DISCOVER"
              title={t('l1_9_title')}
              time="7 Mins"
              timerMins={7}
              onStartTimer={onStartTimer}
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
              solo="Fill the 4 connected DISCOVER landmark boxes + summary sentence on WS 1."
              pair={<span><strong className="text-amber-300">A</strong> checks each clue; <strong className="text-amber-300">B</strong> fills the 4 landmark boxes &amp; Past Simple summary line.</span>}
              group={<span><strong className="text-indigo-300">A</strong> solves Box 1, <strong className="text-indigo-300">D</strong> Box 2, <strong className="text-indigo-300">E</strong> Boxes 3–4; <strong className="text-indigo-300">C</strong> writes the boxes + summary sentence.</span>}
            />
          </section>
        );
      }

      case 10: {
        const transforms = [
          { id: 'tr1', now: 'People live on boats.', past: 'People lived / used to live on boats.' },
          { id: 'tr2', now: 'Traders trade fresh fruit.', past: 'Traders traded fresh fruit at dawn.' },
          { id: 'tr3', now: 'There is a busy harbour.', past: 'There was a typhoon shelter; there were wooden boats.' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · Grammar Workshop"
              title={t('l1_10_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
            />
            <div className="rounded-xl bg-[#0F2429] border border-emerald-500/35 p-4 mb-4 text-sm text-slate-100">
              <p className="font-bold text-emerald-300 mb-1">Golden Rule: Past Simple &amp; “used to + base verb”</p>
              <p>Use <strong className="text-sky-300">had / were / -ed verbs</strong> for single past facts, and <strong className="text-amber-300">used to + bare verb</strong> (live, fish, trade — never <em>used to lived</em>!) for past habits.</p>
            </div>
            <div className="space-y-3 flex-1">
              {transforms.map((item) => {
                const shown = Boolean(revealed[item.id]);
                return (
                  <div key={item.id} className="rounded-xl bg-[#111C30] border border-slate-800 px-5 py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-slate-400">Present: {item.now}</p>
                      <p className={`text-lg font-semibold mt-0.5 ${shown ? 'text-amber-300 anim-pop' : 'text-slate-500'}`}>
                        {shown ? `Past: ${item.past}` : 'Past: Say it aloud first, then reveal!'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleReveal(item.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                    >
                      {shown ? 'Reset' : 'Transform to Past'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 11: {
        const tfItems = [
          { id: 'tf1', text: '1. In the past, many families in Yaumati lived and worked on wooden boats.', ans: 'True' },
          { id: 'tf2', text: '2. Old Yaumati had an MTR station and tall glass skyscrapers everywhere.', ans: 'False' },
          { id: 'tf3', text: '3. People used to buy jade and fresh fruit in traditional street markets.', ans: 'True' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · 2. DISCOVER (Part B)"
              title={t('l1_11_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="space-y-2.5">
              {tfItems.map((item) => {
                const shown = Boolean(revealed[item.id]);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#111C30] border border-slate-800 px-4 py-3 flex items-center justify-between gap-4"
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
              solo="Vote True or False on the board and finish your DISCOVER summary sentence on WS 1."
              pair={<span><strong className="text-amber-300">A</strong> reads each sentence aloud; <strong className="text-amber-300">B</strong> corrects #2 orally and checks the DISCOVER sentence.</span>}
              group={<span><strong className="text-indigo-300">E</strong> leads thumbs vote; <strong className="text-indigo-300">D</strong> checks past verbs; <strong className="text-indigo-300">C</strong> polishes the DISCOVER summary line.</span>}
            />
          </section>
        );
      }

      case 12:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · 3. WORD BANK & ORAL REHEARSAL"
              title={t('l1_12_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <WordBankColumns
              columns={[
                { title: 'Historical Places', words: ['typhoon shelter', 'shophouses', 'fruit market', 'temple'] },
                { title: 'Past Actions', words: ['lived', 'fished', 'traded', 'used to'] },
                { title: 'Describing & Values', words: ['traditional', 'crowded', 'hard-working', 'grateful', 'heritage'] },
              ]}
            />
            <div className="rounded-xl bg-[#162136] border border-amber-400/35 p-4 mt-2">
              <p className="text-xs font-bold text-amber-300 mb-1">2-Minute Oral Builder Before Writing</p>
              <p className="text-base text-slate-100">
                Point to <strong>3 Word Bank chips</strong> and tell your partner 2 spoken sentences: one about a landmark, and one about why you feel <strong>grateful</strong>!
              </p>
            </div>
          </section>
        );

      case 13:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · 4. BIG CHALLENGE (+ Bonus Postcard)"
              title={t('l1_13_title')}
              time="11 Mins"
              timerMins={11}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <p className="text-base text-slate-200 mb-2">{t('l1_13_task')}</p>
            <div className="grid grid-cols-2 gap-4 my-2">
              <div className="rounded-xl bg-[#0F2429] border border-emerald-500/35 p-4">
                <p className="text-xs font-bold text-emerald-300 mb-1">Option 1 · Guided Track (3–4★)</p>
                <p className="text-sm text-slate-100">Complete the 3 sentence frames in Quadrant 3 (BIG CHALLENGE) by typing or dragging Word Bank chips.</p>
              </div>
              <div className="rounded-xl bg-[#16192E] border border-indigo-400/40 p-4">
                <p className="text-xs font-bold text-indigo-300 mb-1">Option 2 · Challenge Track (5★)</p>
                <p className="text-sm text-slate-100">Write 3–4 original Past Simple sentences + a gratitude sentence, then unlock the <strong>1955 Postcard Bonus</strong>!</p>
              </div>
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Write your paragraph independently and tick at least 3 Word Bank words."
              pair={<span><strong className="text-amber-300">A</strong> chooses 3 Word Bank words and drafts orally; <strong className="text-amber-300">B</strong> writes and checks past verbs.</span>}
              group={<span><strong className="text-indigo-300">A</strong> (place), <strong className="text-indigo-300">B</strong> (buildings), <strong className="text-indigo-300">D</strong> (jobs), <strong className="text-indigo-300">E</strong> (gratitude) each add 1 sentence; <strong className="text-indigo-300">C</strong> writes.</span>}
            />
          </section>
        );

      case 14:
      default:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 1 · Share & Exit Ticket"
              title={t('l1_14_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="flex-1 flex flex-col justify-center gap-5">
              <div className="rounded-2xl bg-[#182133] border border-amber-400/40 p-6">
                <p className="text-xs font-bold text-amber-300 mb-2">Spotlight Share · +2 Class Points</p>
                <p className="text-xl text-white font-medium leading-relaxed">
                  2–3 pairs, groups, or solo volunteers read their Old Yaumati paragraph aloud! Listeners count how many Word Bank words they hear.
                </p>
              </div>
              <div className="rounded-2xl bg-[#111C30] border border-sky-400/35 p-6">
                <p className="text-xs font-bold text-sky-300 mb-2">Exit Ticket</p>
                <p className="text-xl text-slate-100 font-medium leading-relaxed">
                  Turn to your partner or teacher and finish this sentence aloud:
                </p>
                <p className="mt-3 font-display text-2xl text-emerald-300">{t('l1_14_exit')}</p>
              </div>
            </div>
          </section>
        );
    }
  }

  // ============================================================================
  // LESSON 2 (slides 4..14 — 70 mins total)
  // ============================================================================
  if (lessonId === 'l2') {
    switch (slideIndex) {
      case 4: {
        const items = [
          { id: 'cs1', text: '1. Riding the MTR train to Yau Ma Tei Station!', ans: 'STOMP · Present' },
          { id: 'cs2', text: '2. Living on a wooden boat in the typhoon shelter!', ans: 'CLAP · Past' },
          { id: 'cs3', text: '3. Watching a film at Broadway Cinematheque!', ans: 'STOMP · Present' },
          { id: 'cs4', text: '4. Pushing wooden fruit handcarts outside the 1913 Market!', ans: 'CLAP · Past' },
          { id: 'cs5', text: '5. Unloading cooled fruit crates from modern electric lorries!', ans: 'STOMP · Present' },
          { id: 'cs6', text: '6. Buying salted fish from street stalls along Shanghai Street!', ans: 'CLAP · Past' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · Movement Warm-Up"
              title={t('l2_4_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-3.5 mb-3 text-base text-slate-100">
              {t('l2_4_prompt')}
            </div>
            <div className="grid grid-cols-2 gap-3 flex-1">
              {items.map((item) => {
                const shown = Boolean(revealed[item.id]);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#111C30] border border-slate-800 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <span className="text-sm text-slate-100 font-medium leading-snug">{item.text}</span>
                    <button
                      type="button"
                      onClick={() => toggleReveal(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                        shown
                          ? item.ans.includes('CLAP')
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50'
                            : 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                      }`}
                    >
                      {shown ? item.ans : 'Reveal'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 5: {
        const clues = [
          { label: 'Buildings', past: '4-storey Tong Lau brick shophouses', now: '30-storey glass towers & shopping malls' },
          { label: 'Transport', past: 'Wooden fishing junks, rickshaws, handcarts', now: 'MTR trains, double-decker buses, delivery vans' },
          { label: 'Streets & Noise', past: 'Open street stalls and quiet nights', now: 'Bright neon/LED lights, heavy traffic & narrow pavements' },
          { label: 'Community Feel', past: 'Neighbours chatted outdoors on wooden stools', now: 'Busy fast pace — we must protect shaded seats & kindness!' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · Visual Detective Check"
              title={t('l2_5_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
            />
            <div className="grid grid-cols-[1.15fr_1fr] gap-5 items-stretch flex-1">
              <div className="space-y-2.5 flex flex-col justify-between">
                <p className="text-sm text-slate-300">{t('l2_5_prompt')}</p>
                {clues.map((c, idx) => {
                  const open = Boolean(revealed[`l2_clue_${idx}`]);
                  return (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => toggleReveal(`l2_clue_${idx}`)}
                      className="rounded-xl bg-[#111C30] border border-slate-700/80 hover:border-sky-400/60 px-4 py-2.5 text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-sm font-bold text-amber-300">{c.label}</span>
                        <span className="font-mono text-[11px] text-sky-300">{open ? 'Compared' : 'Tap Clue'}</span>
                      </div>
                      {open && (
                        <p className="text-xs text-slate-200 mt-1 anim-pop">
                          <strong className="text-amber-200">1960:</strong> {c.past} &nbsp;→&nbsp; <strong className="text-emerald-300">2026:</strong> {c.now}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
              <ThenVsNowSvg className="w-full h-full min-h-[220px]" />
            </div>
          </section>
        );
      }

      case 6:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · 1. SPARK"
              title={t('l2_6_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
              Look at the streets around our school today. Record <strong className="text-amber-300">one good feature</strong>, <strong className="text-rose-300">one street problem</strong>, and choose the focus problem on Worksheet 2 (SPARK).
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              pairSubtitle="Street Audit"
              groupSubtitle="5-Voice Vote"
              solo="Complete the 3 SPARK frames (Quadrant 1) on Worksheet 2."
              pair={<span><strong className="text-amber-300">A</strong> completes One Good Thing; <strong className="text-amber-300">B</strong> completes One Problem &amp; today’s chosen focus.</span>}
              group={<span><strong className="text-indigo-300">A, B</strong> name 1 strength; <strong className="text-indigo-300">D, E</strong> name 1 problem; vote on the focus problem for <strong className="text-indigo-300">C</strong> to write.</span>}
            />
          </section>
        );

      case 7: {
        const grammarPairs = [
          { id: 'gp1', q: 'In 1960, there ____ (was / were) low brick shophouses.', a: 'were (plural: shophouses)' },
          { id: 'gp2', q: 'Now, there ____ (is / are) a fast MTR station.', a: 'is (singular: station)' },
          { id: 'gp3', q: 'Today, Yaumati is ____ (convenient) than before.', a: 'more convenient (long adjective + than)' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · Grammar Lab"
              title={t('l2_7_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
            />
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div className="rounded-xl bg-[#192030] border border-amber-400/35 p-3.5">
                <p className="text-xs font-bold text-amber-300 mb-1">In the Past (1960)</p>
                <p className="text-sm text-slate-100">In the past, there <strong className="text-amber-300">were</strong> low shophouses, and people <strong className="text-amber-300">travelled</strong> by wooden boats.</p>
              </div>
              <div className="rounded-xl bg-[#0F2429] border border-emerald-400/35 p-3.5">
                <p className="text-xs font-bold text-emerald-300 mb-1">Today (2026)</p>
                <p className="text-sm text-slate-100">Now, there <strong className="text-emerald-300">are</strong> tall skyscrapers, and people <strong className="text-emerald-300">travel</strong> by MTR and buses.</p>
              </div>
            </div>
            <div className="space-y-2.5 flex-1">
              {grammarPairs.map((gp) => {
                const open = Boolean(revealed[gp.id]);
                return (
                  <div key={gp.id} className="rounded-xl bg-[#111C30] border border-slate-800 px-4 py-3 flex items-center justify-between gap-4">
                    <span className="text-base text-slate-100">{gp.q}</span>
                    <button
                      type="button"
                      onClick={() => toggleReveal(gp.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                        open ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50' : 'bg-sky-500 text-slate-950'
                      }`}
                    >
                      {open ? gp.a : 'Check Verb'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 8:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · 2. DISCOVER"
              title={t('l2_8_title')}
              time="8 Mins"
              timerMins={8}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-base text-slate-100 space-y-2.5 mb-2">
              <p className="font-bold text-sky-300">Complete the 4 Connected DISCOVER Boxes on Worksheet 2:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-slate-200">
                <li><strong>Box 1 · Transport (Now):</strong> 1960 wooden boats &amp; carts → <em>MTR &amp; modern buses</em></li>
                <li><strong>Box 2 · Buildings (Now):</strong> 1960 brick shophouses → <em>tall glass towers</em></li>
                <li><strong>Box 3 · Streets (Now):</strong> 1960 quiet stalls → <em>bright &amp; noisy traffic</em></li>
                <li><strong>Box 4 · Fairness Check:</strong> We check accessibility next on Slide 11!</li>
              </ul>
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Fill DISCOVER Boxes 1–3 on Worksheet 2."
              pair={<span><strong className="text-amber-300">A</strong> compares 1960 aloud; <strong className="text-amber-300">B</strong> fills Boxes 1–3 on Worksheet 2.</span>}
              group={<span><strong className="text-indigo-300">A</strong> solves Transport, <strong className="text-indigo-300">D</strong> Buildings, <strong className="text-indigo-300">E</strong> Streets; <strong className="text-indigo-300">C</strong> writes Boxes 1–3.</span>}
            />
          </section>
        );

      case 9: {
        const users = [
          { who: 'Wheelchair User', need: 'Needs wide flat ramps & obstacle-free pavements — no steep footbridge stairs!' },
          { who: 'Elderly Neighbour', need: 'Needs shaded benches to rest and smooth non-slip tiles on hot afternoons.' },
          { who: 'Market Porter', need: 'Needs safe loading bays so cardboard boxes do not block pedestrians.' },
          { who: 'YCPS Student', need: 'Needs slower traffic and clear zebra crossings outside school gates.' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · Civic Empathy Lens"
              title={t('l2_9_title')}
              time="5 Mins"
              timerMins={5}
              onStartTimer={onStartTimer}
            />
            <p className="text-sm text-amber-300 font-semibold mb-3">
              Tap each street user to discover what makes Yaumati fair and safe for them:
            </p>
            <div className="grid grid-cols-2 gap-4 flex-1">
              {users.map((u, idx) => {
                const open = Boolean(revealed[`u_${idx}`]);
                return (
                  <button
                    key={u.who}
                    type="button"
                    onClick={() => toggleReveal(`u_${idx}`)}
                    className={`rounded-xl p-5 border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      open ? 'bg-[#0F2429] border-emerald-400/60' : 'bg-[#111C30] border-slate-800 hover:border-sky-400/60'
                    }`}
                  >
                    <p className="font-display text-xl font-bold text-white">{u.who}</p>
                    <p className={`text-sm mt-2 ${open ? 'text-emerald-200 anim-pop' : 'text-slate-400'}`}>
                      {open ? u.need : 'Tap to reveal their daily street need...'}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        );
      }

      case 10: {
        const scenes = [
          { id: 's1', text: 'Scene 1: Cardboard boxes blocking a narrow sidewalk outside a shop.', verdict: 'Needs Improvement' },
          { id: 's2', text: 'Scene 2: Shaded benches and trees near Temple Square for elderly neighbours.', verdict: 'Fair & Safe' },
          { id: 's3', text: 'Scene 3: Steep footbridge stairs with no ramp or elevator.', verdict: 'Needs Improvement' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · 2. DISCOVER (Part B)"
              title={t('l2_10_title')}
              time="7 Mins"
              timerMins={7}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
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
              solo="Fill DISCOVER Box 4 (Fairness Check) + the 'We noticed that...' sentence on WS 2."
              pair={<span><strong className="text-amber-300">A</strong> votes Fair vs. Needs Improvement; <strong className="text-amber-300">B</strong> writes Box 4 &amp; the bottom summary line.</span>}
              group={<span><strong className="text-indigo-300">A &amp; D</strong> judge Scenes 1–3; <strong className="text-indigo-300">B &amp; E</strong> pick the biggest change; <strong className="text-indigo-300">C</strong> completes DISCOVER.</span>}
            />
          </section>
        );
      }

      case 11: {
        const linkers = [
          {
            id: 'lk1',
            parts: 'Yaumati has a convenient MTR station. + Some pavements are very narrow.',
            joined: 'Yaumati has a convenient MTR station. However, some pavements are very narrow.',
          },
          {
            id: 'lk2',
            parts: 'Footbridges have steep stairs. + Elderly neighbours feel tired climbing up.',
            joined: 'Footbridges have steep stairs, so elderly neighbours feel tired climbing up.',
          },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · Linkers Clinic"
              title={t('l2_11_title')}
              time="5 Mins"
              timerMins={5}
              onStartTimer={onStartTimer}
            />
            <div className="rounded-xl bg-[#162136] border border-sky-400/35 p-4 mb-4 text-sm text-slate-100">
              Use <strong className="text-amber-300">However,</strong> to introduce a problem, and <strong className="text-emerald-300">, so</strong> to show who it affects!
            </div>
            <div className="space-y-4 flex-1">
              {linkers.map((lk) => {
                const open = Boolean(revealed[lk.id]);
                return (
                  <div key={lk.id} className="rounded-xl bg-[#111C30] border border-slate-800 p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-slate-400">{lk.parts}</p>
                      <p className={`text-lg font-medium mt-1.5 ${open ? 'text-emerald-300 anim-pop' : 'text-slate-500'}`}>
                        {open ? lk.joined : 'Join both sentences orally, then click to verify punctuation!'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleReveal(lk.id)}
                      className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                    >
                      {open ? 'Reset' : 'Join Sentences'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 12:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · 4. BIG CHALLENGE (+ Street Inspector Bonus)"
              title={t('l2_12_title')}
              time="12 Mins"
              timerMins={12}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <p className="text-base text-slate-200 mb-2">
              Compare Yaumati in 1960 and 2026, and explain one local street problem we should improve.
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

      case 13:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · Peer Assessment"
              title={t('l2_13_title')}
              time="3 Mins"
              timerMins={3}
              onStartTimer={onStartTimer}
            />
            <div className="grid grid-cols-3 gap-4 flex-1 items-stretch">
              {[
                { badge: 'Check 1', title: 'Past vs. Present Verbs', desc: 'Underline one Past tense verb (had / were) and one Present tense verb (is / are).' },
                { badge: 'Check 2', title: 'However & So', desc: 'Did your partner use "However," or ", so" to connect the street problem to real neighbours?' },
                { badge: 'Check 3', title: '3+ Word Bank Chips', desc: 'Count at least 3 ticked/used Word Bank words and give your partner a 4★ or 5★ cheer!' },
              ].map((chk) => (
                <div key={chk.badge} className="rounded-2xl bg-[#111C30] border border-slate-700/80 p-6 flex flex-col justify-center">
                  <p className="font-mono text-xs font-bold text-emerald-300 mb-2">{chk.badge}</p>
                  <h3 className="font-display text-2xl font-bold text-white mb-2">{chk.title}</h3>
                  <p className="text-base text-slate-300 leading-relaxed">{chk.desc}</p>
                </div>
              ))}
            </div>
          </section>
        );

      case 14:
      default:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 2 · Share & Exit Ticket"
              title={t('l2_14_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="flex-1 flex flex-col justify-center gap-5">
              <div className="rounded-2xl bg-[#182133] border border-amber-400/40 p-6">
                <p className="text-xs font-bold text-amber-300 mb-2">Share Time · +2 Class Points</p>
                <p className="text-xl text-white font-medium">
                  Share one street problem you noticed in Yaumati and who it affects!
                </p>
              </div>
              <div className="rounded-2xl bg-[#111C30] border border-sky-400/35 p-6">
                <p className="text-xs font-bold text-sky-300 mb-2">Exit Ticket</p>
                <p className="font-display text-2xl text-emerald-300 leading-relaxed">{t('l2_14_exit')}</p>
              </div>
            </div>
          </section>
        );
    }
  }

  // ============================================================================
  // LESSON 3 (slides 4..14 — 70 mins total)
  // ============================================================================
  if (lessonId === 'l3') {
    switch (slideIndex) {
      case 4:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · Movement Warm-Up"
              title={t('l3_4_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-4 mb-4 text-base text-slate-100">
              Empathy Role-Play! Move slowly in place and feel how different neighbours experience Yaumati’s busy streets:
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

      case 5: {
        const voices = [
          {
            name: 'Grandma Chan (82)',
            tag: 'Uses a walking frame',
            quote: '"Empty boxes block the narrow pavement outside the shops, and I cannot find a shaded bench when my knees hurt."',
          },
          {
            name: 'Uncle Lee (60)',
            tag: 'Fruit Market worker since 1995',
            quote: '"In July and August, unloading heavy crates is baking hot. A cool shaded rest area would help all market workers."',
          },
          {
            name: 'Mei-Ling (10)',
            tag: 'P5 student at YCPS',
            quote: '"At 7:55 AM, vans turn corners too quickly near the school zebra crossing. Drivers must slow down!"',
          },
        ];
        const activeVoice = voices[selectedTab % voices.length];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · Community Voices Explorer"
              title={t('l3_5_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
            />
            <div className="grid grid-cols-[1.25fr_1fr] gap-5 items-stretch flex-1">
              <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    {voices.map((v, i) => (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => {
                          SoundFX.playClick();
                          setSelectedTab(i);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          selectedTab === i ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {v.name}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs font-mono text-sky-300 mb-1">{activeVoice.tag}</p>
                  <p className="text-lg text-white font-medium leading-relaxed">{activeVoice.quote}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleReveal('l3_quiz')}
                    className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {revealed['l3_quiz'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    <span>{revealed['l3_quiz'] ? 'Hide Quick Check' : 'Check Quiz Answer'}</span>
                  </button>
                  {revealed['l3_quiz'] && (
                    <p className="text-xs font-semibold text-emerald-300 anim-pop">{t('l3_5_a')}</p>
                  )}
                </div>
              </div>
              <CommunityVoicesSvg className="w-full h-full min-h-[190px]" />
            </div>
          </section>
        );
      }

      case 6:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · 1. SPARK"
              title={t('l3_6_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
              Pick <strong className="text-sky-300">two groups of Yaumati neighbours</strong>, explain how helping them makes a difference, and choose one group to focus on today (SPARK on Worksheet 3).
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Complete the 3 SPARK frames (Quadrant 1) on Worksheet 3."
              pair={<span><strong className="text-amber-300">A</strong> completes Frame 1 (If we help...); <strong className="text-amber-300">B</strong> completes Frame 2 &amp; selects today’s focus group.</span>}
              group={<span><strong className="text-indigo-300">A–E</strong> suggest neighbour groups around the table; <strong className="text-indigo-300">C</strong> writes Quadrant 1 on Worksheet 3.</span>}
            />
          </section>
        );

      case 7: {
        const fixes = [
          { id: 'fx1', bad: 'Shopkeepers shoulds keeps the pavement clear.', good: 'Shopkeepers should keep the pavement clear so that elderly neighbours can walk safely.' },
          { id: 'fx2', bad: 'Drivers must slowing down near our school.', good: 'Drivers must slow down near our school so that students cross safely.' },
          { id: 'fx3', bad: 'The community can plants shaded trees.', good: 'The community can plant shaded trees so that workers stay cool.' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · Grammar Lab"
              title={t('l3_7_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
            />
            <div className="rounded-xl bg-[#0F2429] border border-emerald-500/35 p-3.5 mb-3 text-sm text-slate-100">
              <strong className="text-emerald-300">Golden Rule:</strong> Modal verb (<code className="font-mono text-sky-300">should / must / can</code>) + <strong>bare base verb</strong> (no -s, no -ed, no -ing) + <strong className="text-amber-300">so that</strong> + reason!
            </div>
            <div className="space-y-2.5 flex-1">
              {fixes.map((fx) => {
                const open = Boolean(revealed[fx.id]);
                return (
                  <div key={fx.id} className="rounded-xl bg-[#111C30] border border-slate-800 px-4 py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-rose-300 font-mono">Fix this: “{fx.bad}”</p>
                      <p className={`text-base font-medium mt-1 ${open ? 'text-emerald-300 anim-pop' : 'text-slate-500'}`}>
                        {open ? fx.good : 'Spot the verb mistake and say the fix aloud...'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleReveal(fx.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                    >
                      {open ? 'Hide Fix' : 'Show Fix'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 8:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · 2. DISCOVER"
              title={t('l3_8_title')}
              time="9 Mins"
              timerMins={9}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-4 mb-2 space-y-1.5 text-base text-slate-100">
              <p className="text-xs font-bold text-emerald-300">Complete the 4 Connected DISCOVER Boxes + Chosen Action on WS 3:</p>
              <p>• <strong>Box 1 · Grandma Chan (82):</strong> <strong className="text-sky-300">keep pavements clear</strong> (blocked sidewalks)</p>
              <p>• <strong>Box 2 · Uncle Lee (60):</strong> <strong className="text-sky-300">plant shaded trees</strong> (hot market crates)</p>
              <p>• <strong>Box 3 · Mei-Ling (P5):</strong> <strong className="text-sky-300">slow down at crossing</strong> (fast morning vans)</p>
              <p>• <strong>Box 4 · YCPS Action:</strong> <strong className="text-emerald-300">greet &amp; hold doors</strong> → then pick your top action below!</p>
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Fill all 4 DISCOVER solution boxes + the 'We have chosen to...' line on WS 3."
              pair={<span><strong className="text-amber-300">A</strong> brainstorms each solution; <strong className="text-amber-300">B</strong> fills the 4 boxes &amp; selects the top action.</span>}
              group={<span><strong className="text-indigo-300">A</strong> Grandma Chan, <strong className="text-indigo-300">D</strong> Uncle Lee, <strong className="text-indigo-300">E</strong> Mei-Ling, <strong className="text-indigo-300">B</strong> YCPS Action; <strong className="text-indigo-300">C</strong> writes DISCOVER.</span>}
            />
          </section>
        );

      case 9:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · Spoken Empathy Lab"
              title={t('l3_9_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
            />
            <p className="text-sm text-slate-300 mb-3">
              Practise this 3-line polite dialogue with your partner, then swap roles! Speak with a warm smile and gentle voice:
            </p>
            <div className="space-y-3 flex-1">
              {[
                { speaker: 'YCPS Student (Speaker A)', line: '“Excuse me, Grandma Chan! May I help you carry your shopping bag past those boxes?”', color: 'border-emerald-400/50 text-emerald-300' },
                { speaker: 'Neighbour (Speaker B)', line: '“Oh, thank you so much! It is hard to walk when the pavement is narrow.”', color: 'border-amber-400/50 text-amber-300' },
                { speaker: 'YCPS Student (Speaker A)', line: '“You are very welcome! We should always keep Yaumati safe and welcoming for everyone.”', color: 'border-sky-400/50 text-sky-300' },
              ].map((d) => (
                <div key={d.speaker} className={`rounded-xl bg-[#111C30] border p-4 ${d.color}`}>
                  <p className="text-xs font-mono font-bold mb-1">{d.speaker}</p>
                  <p className="text-lg text-white font-medium">{d.line}</p>
                </div>
              ))}
            </div>
          </section>
        );

      case 10:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · 3. WORD BANK CHECK"
              title={t('l3_10_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <WordBankColumns
              columns={[
                { title: 'Neighbours', words: ['elderly residents', 'wheelchair users', 'shopkeepers', 'students'] },
                { title: 'Action Verbs', words: ['should keep clear', 'should slow down', 'can plant', 'can share'] },
                { title: 'Values & Results', words: ['empathy', 'kindness', 'shaded', 'safe', 'welcoming', 'respect'] },
              ]}
            />
            <div className="rounded-xl bg-[#162136] border border-indigo-400/35 p-4 mt-2 text-base text-slate-100">
              Choose your top <strong>3 Word Bank phrases</strong> right now before writing your Community Care Pledge!
            </div>
          </section>
        );

      case 11:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · 4. BIG CHALLENGE (+ Kindness Dialogue Bonus)"
              title={t('l3_11_title')}
              time="12 Mins"
              timerMins={12}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <p className="text-base text-slate-200 mb-2">
              Write a <strong className="text-white">Community Care Pledge</strong> explaining who needs help in Yaumati and what we should do to show empathy and respect.
            </p>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Write your 4-sentence pledge independently and tick 3 Word Bank words."
              pair={<span><strong className="text-amber-300">A</strong> drafts Sentences 1–2 (neighbour &amp; problem); <strong className="text-amber-300">B</strong> drafts Sentences 3–4 (action &amp; result).</span>}
              group={<span><strong className="text-indigo-300">A, B, D, E</strong> each contribute one pledge sentence; <strong className="text-indigo-300">C</strong> writes and checks modal verbs.</span>}
            />
          </section>
        );

      case 12:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · Partner Spoken Rehearsal"
              title={t('l3_12_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="grid grid-cols-2 gap-5 flex-1 items-stretch">
              <div className="rounded-2xl bg-[#111C30] border border-amber-400/40 p-6 flex flex-col justify-center space-y-2">
                <p className="font-mono text-xs font-bold text-amber-300">Round 1 · 2 Minutes</p>
                <h3 className="font-display text-2xl font-bold text-white">Speaker A Reads Aloud</h3>
                <p className="text-base text-slate-200">Read your Care Pledge with strong posture. Speaker B checks that every modal verb has NO “-s” or “-ed”!</p>
              </div>
              <div className="rounded-2xl bg-[#111C30] border border-emerald-400/40 p-6 flex flex-col justify-center space-y-2">
                <p className="font-mono text-xs font-bold text-emerald-300">Round 2 · 2 Minutes</p>
                <h3 className="font-display text-2xl font-bold text-white">Speaker B Reads Aloud</h3>
                <p className="text-base text-slate-200">Swap roles! Give your partner one warm compliment starting with: “I liked how you helped...”</p>
              </div>
            </div>
          </section>
        );

      case 13:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · Class Spotlight"
              title={t('l3_13_title')}
              time="5 Mins"
              timerMins={5}
              onStartTimer={onStartTimer}
            />
            <div className="rounded-2xl bg-[#182133] border border-amber-400/40 p-7 flex-1 flex flex-col justify-center space-y-4">
              <p className="text-xs font-bold text-amber-300">Spotlight Share · +2 Class Points</p>
              <p className="text-2xl text-white font-medium leading-relaxed">
                Invite 3 pairs, groups, or volunteers to project and read their Community Care Pledge aloud!
              </p>
              <p className="text-base text-emerald-300">
                Audience Mission: Give two encouraging claps and call out one caring action you heard!
              </p>
            </div>
          </section>
        );

      case 14:
      default:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 3 · Exit Check & Preview"
              title={t('l3_14_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="flex-1 flex flex-col justify-center gap-5">
              <div className="rounded-2xl bg-[#111C30] border border-sky-400/40 p-6">
                <p className="text-xs font-bold text-sky-300 mb-2">Oral Exit Check</p>
                <p className="font-display text-2xl text-emerald-300">
                  “We should ______________________ so that ______________________.”
                </p>
              </div>
              <div className="rounded-2xl bg-[#16192E] border border-indigo-400/40 p-6">
                <p className="text-xs font-bold text-indigo-300 mb-2">Preview of Lesson 4</p>
                <p className="text-xl text-slate-100 leading-relaxed">
                  Next lesson, you become <strong className="text-sky-300">Urban Designers for Yaumati 2050</strong> — turning today’s caring ideas into real blueprints!
                </p>
              </div>
            </div>
          </section>
        );
    }
  }

  // ============================================================================
  // LESSON 4 (slides 4..14 — 70 mins total)
  // ============================================================================
  if (lessonId === 'l4') {
    switch (slideIndex) {
      case 4:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · Movement Warm-Up"
              title={t('l4_4_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-4 mb-4 text-base text-slate-100">
              Imagine it is the year 2050! Stand up and act out our green, caring, and heritage future neighbourhood:
            </div>
            <div className="grid grid-cols-2 gap-4 flex-1">
              {[
                '1. Walking through a cool rooftop garden above Temple Street!',
                '2. Helping an elderly neighbour onto a smooth solar street lift!',
                '3. Sitting on shaded recycled-wood smart benches!',
                '4. Snapping a photo outside the 1913 Heritage Fruit Museum!',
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

      case 5: {
        const pillars = [
          { id: 'p1', title: '1. Green / Eco Pillar', desc: 'Vertical forests, solar street lights, cool rooftop gardens, car-free pedestrian zones.' },
          { id: 'p2', title: '2. Caring / Inclusive Pillar', desc: 'Step-free street elevators, wide wheelchair ramps, misting rest benches for elders.' },
          { id: 'p3', title: '3. Heritage / Culture Pillar', desc: 'Preserving 1913 brick Fruit Market arches, Tin Hau Temple & youth art hubs.' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · Flipped Design Explorer"
              title={t('l4_5_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
            />
            <div className="grid grid-cols-[1.25fr_1fr] gap-5 items-stretch flex-1">
              <div className="space-y-3 flex flex-col justify-center">
                {pillars.map((p) => {
                  const open = Boolean(revealed[p.id]);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleReveal(p.id)}
                      className="rounded-xl bg-[#111C30] border border-slate-700/80 hover:border-sky-400/60 p-4 text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-lg font-bold text-amber-300">{p.title}</span>
                        <span className="font-mono text-xs text-sky-300">{open ? 'Examples Shown' : 'Tap to Explore'}</span>
                      </div>
                      {open && <p className="text-sm text-slate-200 mt-1.5 anim-pop">{p.desc}</p>}
                    </button>
                  );
                })}
              </div>
              <Tech2050Svg className="w-full h-full min-h-[200px]" />
            </div>
          </section>
        );
      }

      case 6:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · 1. SPARK"
              title={t('l4_6_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
              Pick <strong className="text-sky-300">two Yaumati problems</strong>, explain what happens if we solve them (<code className="font-mono text-emerald-300">If we solve..., then...</code>), and choose one spot to redesign for 2050 on Worksheet 4!
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              pairSubtitle="Think-Pair-Write"
              groupSubtitle="Rapid Brainstorm"
              solo="Complete the 3 SPARK frames (Quadrant 1) on Worksheet 4."
              pair={<span><strong className="text-amber-300">A</strong> fills Problem 1; <strong className="text-amber-300">B</strong> fills Problem 2 &amp; selects today’s redesign spot.</span>}
              group={<span><strong className="text-indigo-300">A–E</strong> brainstorm 2 local problems in 60s; <strong className="text-indigo-300">A</strong> leads a vote on the spot for <strong className="text-indigo-300">C</strong> to write.</span>}
            />
          </section>
        );

      case 7: {
        const conds = [
          { id: 'cnd1', ifPart: 'If we add a solar rooftop garden,', thenPart: 'then the street will stay 5°C cooler!' },
          { id: 'cnd2', ifPart: 'If we build a street elevator,', thenPart: 'then elderly neighbours will travel safely!' },
          { id: 'cnd3', ifPart: 'If we protect the 1913 arches,', thenPart: 'then students will remember Yaumati history!' },
        ];
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · Grammar Lab"
              title={t('l4_7_title')}
              time="6 Mins"
              timerMins={6}
              onStartTimer={onStartTimer}
            />
            <div className="rounded-xl bg-[#0F2429] border border-emerald-500/35 p-3.5 mb-3 text-sm text-slate-100">
              <strong className="text-emerald-300">First Conditional Rule:</strong> <code className="font-mono text-sky-300">If + Present Simple</code> (NEVER “If we will”!), <code className="font-mono text-amber-300">then ... will / can + base verb</code>.
            </div>
            <div className="space-y-3 flex-1">
              {conds.map((c) => {
                const open = Boolean(revealed[c.id]);
                return (
                  <div key={c.id} className="rounded-xl bg-[#111C30] border border-slate-800 px-5 py-3.5 flex items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2 text-lg">
                      <span className="font-semibold text-sky-300">{c.ifPart}</span>
                      <span className={open ? 'font-bold text-emerald-300 anim-pop' : 'text-slate-500 font-mono text-sm'}>
                        {open ? c.thenPart : '→ Predict the “then...” result!'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleReveal(c.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                    >
                      {open ? 'Reset' : 'Complete Result'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 8:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · Design Studio Briefing"
              title={t('l4_8_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="grid grid-cols-2 gap-5 flex-1 items-stretch">
              <div className="rounded-2xl bg-[#111C30] border border-sky-400/40 p-5 flex flex-col justify-center space-y-2.5">
                <p className="font-mono text-xs font-bold text-sky-300">Step 1 · Choose Your Target Spot</p>
                <div className="grid grid-cols-2 gap-2 text-sm font-semibold text-white">
                  {['Temple Street', 'Fruit Market', 'Outside Our School', 'Yau Ma Tei Park'].map((spot) => (
                    <div key={spot} className="rounded-lg bg-slate-900 border border-slate-700 p-2.5 text-center">{spot}</div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl bg-[#111C30] border border-emerald-400/40 p-5 flex flex-col justify-center space-y-2">
                <p className="font-mono text-xs font-bold text-emerald-300">Step 2 · Sketch + Pitch Script Toggle</p>
                <p className="text-base text-slate-200 leading-relaxed">
                  In Quadrant 3 (BIG CHALLENGE), use the <strong>Sketch</strong> tab to draw &amp; stamp 2050 icons, then switch to <strong>Pitch Script</strong> to write your Mayor Pitch!
                </p>
              </div>
            </div>
          </section>
        );

      case 9:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · 2. DISCOVER (4-Box Trail)"
              title={t('l4_9_title')}
              time="7 Mins"
              timerMins={7}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="grid grid-cols-4 gap-3 my-2">
              <div className="rounded-xl bg-slate-900/90 border border-emerald-500/35 p-3.5">
                <strong className="text-emerald-300 text-xs">1. Eco Idea</strong>
                <p className="text-xs text-slate-300 mt-1">solar rooftop garden / vertical forest</p>
              </div>
              <div className="rounded-xl bg-slate-900/90 border border-sky-500/35 p-3.5">
                <strong className="text-sky-300 text-xs">2. Caring Idea</strong>
                <p className="text-xs text-slate-300 mt-1">wide ramp &amp; smooth street lift</p>
              </div>
              <div className="rounded-xl bg-slate-900/90 border border-amber-500/35 p-3.5">
                <strong className="text-amber-300 text-xs">3. Heritage Idea</strong>
                <p className="text-xs text-slate-300 mt-1">1913 brick mini museum / arches</p>
              </div>
              <div className="rounded-xl bg-slate-900/90 border border-indigo-500/35 p-3.5">
                <strong className="text-indigo-300 text-xs">4. Target Spot</strong>
                <p className="text-xs text-slate-300 mt-1">Fruit Market / Temple St / School</p>
              </div>
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Fill the 4 DISCOVER boxes + 'We have chosen to create...' on WS 4."
              pair={<span><strong className="text-amber-300">A</strong> brainstorms Eco &amp; Caring; <strong className="text-amber-300">B</strong> adds Heritage, Spot &amp; the summary sentence.</span>}
              group={<span><strong className="text-indigo-300">A</strong> Eco, <strong className="text-indigo-300">E</strong> Caring, <strong className="text-indigo-300">B</strong> Heritage, <strong className="text-indigo-300">D</strong> Spot; <strong className="text-indigo-300">C</strong> writes DISCOVER.</span>}
            />
          </section>
        );

      case 10:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · 3. BIG CHALLENGE (Part A · Blueprint Sketch)"
              title={t('l4_10_title')}
              time="10 Mins"
              timerMins={10}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-base text-slate-100 leading-relaxed mb-2">
              Go to Quadrant 3 (<strong>BIG CHALLENGE</strong>) on Worksheet 4! Pick your <strong>Target Spot</strong>, stamp &amp; draw your <strong>Eco + Caring + Heritage</strong> upgrades, and add clear English labels on your Blueprint.
            </div>
            <ModeCardsRow
              groupingMode={groupingMode}
              pairSubtitle="Design Duo"
              groupSubtitle="Station Blueprint"
              solo="Draw &amp; stamp at least 3 clearly labelled 2050 upgrades."
              pair={<span><strong className="text-amber-300">A</strong> selects the spot &amp; places 2050 Stamps; <strong className="text-amber-300">B</strong> draws pathways &amp; writes labels.</span>}
              group={<span><strong className="text-indigo-300">B</strong> manages tablet; <strong className="text-indigo-300">D</strong> draws/stamps Eco, Caring &amp; Heritage icons while <strong className="text-indigo-300">A &amp; E</strong> direct placement.</span>}
            />
          </section>
        );

      case 11:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · 4. WORD BANK & PITCH ANATOMY"
              title={t('l4_11_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <WordBankColumns
              columns={[
                { title: 'Spark Words', words: ['safer', 'cooler', 'better', 'greener', 'helps', 'accessible'] },
                { title: 'Discover & Design', words: ['improve', 'solar lights', 'rooftop garden', 'street elevator', 'heritage museum', 'reduce'] },
                { title: 'Future Modals', words: ['will', 'could', 'might', 'because'] },
              ]}
            />
            <div className="grid grid-cols-4 gap-3 mt-2 text-xs">
              {[
                '1. Greeting & Spot Name',
                '2. Eco & Caring Upgrades',
                '3. Who It Helps (could / will)',
                '4. Heritage Pride Closing',
              ].map((step) => (
                <div key={step} className="rounded-lg bg-[#111C30] border border-sky-400/35 p-3 font-bold text-sky-200 text-center">
                  {step}
                </div>
              ))}
            </div>
          </section>
        );

      case 12:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · 3. BIG CHALLENGE (Part B · Pitch Script + Bonus)"
              title={t('l4_12_title')}
              time="11 Mins"
              timerMins={11}
              onStartTimer={onStartTimer}
              action={worksheetBtn}
            />
            <p className="text-base text-slate-200 mb-2">
              Switch BIG CHALLENGE on Worksheet 4 to <strong className="text-emerald-300">Pitch Script</strong>, write your 2050 pitch using <strong className="text-sky-300">will / could / might</strong>, and unlock your <strong>2050 Mayor Slogan &amp; Q&amp;A Shield</strong>!
            </p>
            <ModeCardsRow
              groupingMode={groupingMode}
              solo="Complete the Pitch Script and tick 3+ Word Bank words."
              pair={<span><strong className="text-amber-300">A</strong> drafts Vision &amp; Upgrades; <strong className="text-amber-300">B</strong> writes Who It Helps &amp; Heritage Closing.</span>}
              group={<span><strong className="text-indigo-300">C</strong> writes as <strong className="text-indigo-300">E</strong> (intro), <strong className="text-indigo-300">A</strong> (Eco), <strong className="text-indigo-300">D</strong> (Caring), and <strong className="text-indigo-300">B</strong> (Heritage) craft each line.</span>}
            />
          </section>
        );

      case 13:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · Timing Practice"
              title={t('l4_13_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="flex-1 flex flex-col justify-center gap-4">
              <div className="rounded-2xl bg-[#111C30] border border-amber-400/40 p-6 space-y-2">
                <p className="font-mono text-xs font-bold text-amber-300">60-Second Whisper Rehearsal</p>
                <p className="text-xl text-white font-medium">
                  Stand beside your desk, point to your blueprint features, and whisper-read your full 4-sentence pitch in under 60 seconds!
                </p>
              </div>
              <div className="rounded-2xl bg-[#0F2429] border border-emerald-400/35 p-5 text-base text-emerald-200">
                Help your partner pronounce tricky words smoothly: <strong>eco-friendly · elevator · inclusive · heritage</strong>.
              </div>
            </div>
          </section>
        );

      case 14:
      default:
        return (
          <section className="slide-container">
            <SlideHeader
              kicker="Lesson 4 · Blueprint Check"
              title={t('l4_14_title')}
              time="4 Mins"
              timerMins={4}
              onStartTimer={onStartTimer}
            />
            <div className="flex-1 flex flex-col justify-center">
              <div className="rounded-2xl bg-[#0F2429] border border-emerald-400/40 p-7 space-y-4">
                <div className="flex items-center gap-2.5 text-emerald-300">
                  <CheckCircle2 className="w-6 h-6" />
                  <h3 className="font-display text-2xl font-bold text-white">Ready for Lesson 5 Live Showcase!</h3>
                </div>
                <ul className="space-y-3 text-lg text-slate-100 list-disc pl-6">
                  <li>Your 2050 Blueprint has clear English labels (Eco, Caring &amp; Heritage).</li>
                  <li>You ticked and used at least <strong>3 Word Bank words</strong> in your pitch script.</li>
                  <li>Every team member’s name and speaking turn is saved on Worksheet 4!</li>
                </ul>
              </div>
            </div>
          </section>
        );
    }
  }

  // ============================================================================
  // LESSON 5 (slides 4..13 — 70 mins total)
  // ============================================================================
  switch (slideIndex) {
    case 4:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · Movement & Voice Warm-Up"
            title={t('l5_4_title')}
            time="4 Mins"
            timerMins={4}
            onStartTimer={onStartTimer}
          />
          <div className="rounded-xl bg-[#172133] border border-amber-400/35 p-4 mb-4 text-base text-slate-100">
            Stand tall like a 2050 City Architect! Practice our 3 Golden Presentation Rules together:
          </div>
          <div className="grid grid-cols-3 gap-5 flex-1">
            {[
              { num: 'Rule 1', title: 'Tablets Flat', desc: 'Keep tablets flat on the desk while classmates are presenting.' },
              { num: 'Rule 2', title: 'Big Voice & Eye Contact', desc: 'Project your voice clearly to the back row of the classroom.' },
              { num: 'Rule 3', title: 'Point to Blueprint', desc: 'Show your Eco, Caring, and Heritage upgrades clearly.' },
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

    case 5: {
      const phrases = [
        { id: 'sp1', title: 'Opening Hook', say: '“Good morning teachers and classmates! Welcome to our 2050 design for [Spot]!”' },
        { id: 'sp2', title: 'Passing the Mic', say: '“Now I will pass to [Name] to explain our Caring feature!”' },
        { id: 'sp3', title: 'Q&A Rescue Card', say: '“Thank you for that great question! In our design, this helps...”' },
        { id: 'sp4', title: 'Proud Closing', say: '“Remember our slogan: [Your Slogan]! Thank you for listening!”' },
      ];
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · Presentation Toolkit"
            title={t('l5_5_title')}
            time="5 Mins"
            timerMins={5}
            onStartTimer={onStartTimer}
          />
          <div className="grid grid-cols-2 gap-4 flex-1">
            {phrases.map((ph) => {
              const open = Boolean(revealed[ph.id]);
              return (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => toggleReveal(ph.id)}
                  className="rounded-xl bg-[#111C30] border border-slate-700/80 hover:border-sky-400/60 p-5 text-left cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-bold text-amber-300">{ph.title}</span>
                    <span className="font-mono text-xs text-sky-300">{open ? 'Practised' : 'Tap to Echo'}</span>
                  </div>
                  <p className="text-base text-slate-100 mt-2 leading-relaxed">{ph.say}</p>
                </button>
              );
            })}
          </div>
        </section>
      );
    }

    case 6:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · 1. SPARK"
            title={t('l5_6_title')}
            time="7 Mins"
            timerMins={7}
            onStartTimer={onStartTimer}
            action={worksheetBtn}
          />
          <div className="rounded-xl bg-[#111C30] border border-slate-700/80 p-5 text-lg text-slate-100 leading-relaxed mb-3">
            Review your Lesson 4 blueprint in <strong className="text-sky-300">SPARK (Quadrant 1) on Worksheet 5</strong>: write at least 2 final improvements (<code className="font-mono text-emerald-300">If we change..., then...</code>), then rehearse your 60s pitch!
          </div>
          <ModeCardsRow
            groupingMode={groupingMode}
            pairSubtitle="Dual-Voice"
            groupSubtitle="Full Team"
            solo="Write 2 SPARK improvements using Word Bank verbs &amp; rehearse twice."
            pair={<span><strong className="text-amber-300">A</strong> writes Improvement 1 &amp; rehearses Part 1; <strong className="text-amber-300">B</strong> writes Improvement 2 &amp; rehearses Part 2.</span>}
            group={<span><strong className="text-indigo-300">D &amp; E</strong> propose 2 final design upgrades for <strong className="text-indigo-300">C</strong> to write, then run a 60s full-team rehearsal.</span>}
          />
        </section>
      );

    case 7:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · 2. DISCOVER (Round 1)"
            title={t('l5_7_title')}
            time="12 Mins"
            timerMins={12}
            onStartTimer={onStartTimer}
            action={worksheetBtn}
          />
          <div className="grid grid-cols-2 gap-4 mb-2">
            <div className="rounded-xl bg-[#0F2429] border border-emerald-400/35 p-4">
              <p className="text-xs font-bold text-emerald-300 mb-1">Round 1 · Live Spotlight Pitches</p>
              <p className="text-base text-slate-100">
                First half of teams pitch with their Blueprint Spotlighted on screen! Complete <strong>Peer Feedback Box #1</strong> on Worksheet 5.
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
            solo="Listen closely and complete Peer Feedback Box #1."
            pair={<span><strong className="text-amber-300">A</strong> fills in Presenter &amp; Feature; <strong className="text-amber-300">B</strong> writes who it helps.</span>}
            group={<span><strong className="text-indigo-300">A &amp; B</strong> choose the best feature; <strong className="text-indigo-300">D &amp; E</strong> name who it helps; <strong className="text-indigo-300">C</strong> records Box #1.</span>}
          />
        </section>
      );

    case 8:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · Half-Time Energiser"
            title={t('l5_8_title')}
            time="3 Mins"
            timerMins={3}
            onStartTimer={onStartTimer}
          />
          <div className="grid grid-cols-3 gap-4 flex-1 items-stretch">
            {[
              { step: '1. Stretch Tall', desc: 'Reach up high like a 2050 Vertical Forest tower reaching for clean sunlight!' },
              { step: '2. Deep Solar Breath', desc: 'Breathe in fresh park air for 3 seconds... breathe out street noise!' },
              { step: '3. Round 1 Shoutout', desc: 'Give a big two-clap cheer to our brave Round 1 speakers! (+1 Class Point!)' },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl bg-[#111C30] border border-emerald-400/35 p-6 flex flex-col justify-center">
                <p className="font-display text-2xl font-bold text-emerald-300 mb-2">{item.step}</p>
                <p className="text-base text-slate-200 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case 9:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · 2. DISCOVER (Round 2 & Gallery Walk)"
            title={t('l5_9_title')}
            time="12 Mins"
            timerMins={12}
            onStartTimer={onStartTimer}
            action={worksheetBtn}
          />
          <div className="rounded-xl bg-[#111C30] border border-sky-400/40 p-5 mb-2 space-y-2">
            <p className="text-xs font-bold text-sky-300">Round 2 · Remaining Pitches &amp; Feedback Box #2</p>
            <p className="text-lg text-white">
              “We like [Name / Group]’s idea to build ________________ because it will help ________________.”
            </p>
          </div>
          <ModeCardsRow
            groupingMode={groupingMode}
            solo="Complete Peer Feedback Box #2 on Worksheet 5."
            pair={<span>Swap roles! <strong className="text-amber-300">B</strong> leads Feedback Box #2 and shares one compliment aloud.</span>}
            group={<span>Check your Word Bank Vocabulary boxes (Section 3) while completing Feedback Box #2!</span>}
          />
        </section>
      );

    case 10:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · Audience Praise & Superlatives"
            title={t('l5_10_title')}
            time="5 Mins"
            timerMins={5}
            onStartTimer={onStartTimer}
          />
          <div className="grid grid-cols-3 gap-4 flex-1 items-stretch">
            {[
              { award: 'Greenest Eco Design', color: 'text-emerald-300 border-emerald-400/40', prompt: 'Which team designed the coolest rooftop forest or solar street?' },
              { award: 'Kindest & Most Caring', color: 'text-sky-300 border-sky-400/40', prompt: 'Which team helped elderly residents and wheelchair users best?' },
              { award: 'Best Heritage Pride', color: 'text-amber-300 border-amber-400/40', prompt: 'Which team honoured Old Yaumati landmarks most creatively?' },
            ].map((a) => (
              <div key={a.award} className={`rounded-2xl bg-[#111C30] border p-6 flex flex-col justify-center ${a.color}`}>
                <p className="font-display text-2xl font-bold mb-2">{a.award}</p>
                <p className="text-base text-slate-200 leading-relaxed">{a.prompt}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case 11:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · 4. BIG CHALLENGE (+ Time Capsule Bonus)"
            title={t('l5_11_title')}
            time="10 Mins"
            timerMins={10}
            onStartTimer={onStartTimer}
            action={worksheetBtn}
          />
          <div className="flex-1 flex flex-col justify-center gap-3.5">
            {[
              '1. One thing I learned about Old Yaumati is...',
              '2. One way we can care for our neighbours today is...',
              '3. My favourite Yaumati 2050 idea in our class is...',
            ].map((line) => (
              <div
                key={line}
                className="rounded-xl bg-[#111C30] border border-slate-800 px-6 py-4 text-xl font-medium text-slate-100"
              >
                {line}
              </div>
            ))}
          </div>
        </section>
      );

    case 12:
      return (
        <section className="slide-container">
          <SlideHeader
            kicker="Lesson 5 · 2050 Time Capsule"
            title={t('l5_12_title')}
            time="4 Mins"
            timerMins={4}
            onStartTimer={onStartTimer}
          />
          <div className="rounded-2xl bg-[#16192E] border border-amber-400/40 p-7 flex-1 flex flex-col justify-center space-y-4">
            <p className="font-mono text-xs font-bold text-amber-300">In 2050, you will be ~35 years old!</p>
            <p className="text-2xl text-white font-medium leading-relaxed">
              “One special thing in Yaumati I hope NEVER disappears is ________________, and my promise today is ________________.”
            </p>
          </div>
        </section>
      );

    case 13:
    default:
      return (
        <section className="slide-container">
          <SlideHeader kicker="Lesson 5 · Unit Finale" title={t('l5_13_title')} time="4 Mins" />
          <div className="grid grid-cols-[1.4fr_0.8fr] gap-5 mb-4">
            <FuturisticSkylineSvg className="w-full h-[195px]" />
            <ShowcaseStarSvg className="w-full h-[195px]" />
          </div>
          <div className="rounded-2xl bg-[#182133] border border-amber-400/45 p-6 flex items-center justify-between gap-6 mt-auto">
            <div>
              <p className="text-xs font-bold text-amber-300 mb-1">Congratulations, Primary 5 Future Architects!</p>
              <p className="text-lg text-slate-100 leading-relaxed">
                Check the Class Points scoreboard and celebrate our caring, eco-friendly designs for Yaumati 2050!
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
