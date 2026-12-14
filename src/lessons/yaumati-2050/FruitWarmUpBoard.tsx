import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Music,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Snowflake,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SoundFX } from '../../shell/soundFx';
import { ExercisePoseKey, ExercisePoseSvg, FruitKey, FruitSvgIcon } from './artwork';

interface FollowFruitCard {
  num: number;
  fruit: FruitKey;
  pose: ExercisePoseKey;
  label: string;
  spoken: string;
  bgClass: string;
  borderClass: string;
  badgeBgClass: string;
  activeRingClass: string;
}

const FOLLOW_FRUIT_CARDS: FollowFruitCard[] = [
  {
    num: 1,
    fruit: 'apple',
    pose: 'arms_up',
    label: '1. APPLE = ARMS UP',
    spoken: 'Number 1! Apple — arms up!',
    bgClass: 'bg-[#FFE4E6]',
    borderClass: 'border-[#F87171]',
    badgeBgClass: 'bg-[#EF4444]',
    activeRingClass: 'ring-[#DC2626]',
  },
  {
    num: 2,
    fruit: 'banana',
    pose: 'running',
    label: '2. BANANA = RUNNING',
    spoken: 'Number 2! Banana — running!',
    bgClass: 'bg-[#FEF9C3]',
    borderClass: 'border-[#FACC15]',
    badgeBgClass: 'bg-[#EAB308]',
    activeRingClass: 'ring-[#CA8A04]',
  },
  {
    num: 3,
    fruit: 'dragonfruit',
    pose: 'crouch',
    label: '3. DRAGON FRUIT = CROUCH DOWN',
    spoken: 'Number 3! Dragon fruit — crouch down!',
    bgClass: 'bg-[#FCE7F3]',
    borderClass: 'border-[#EC4899]',
    badgeBgClass: 'bg-[#DB2777]',
    activeRingClass: 'ring-[#BE185D]',
  },
  {
    num: 4,
    fruit: 'blueberries',
    pose: 'side_twist',
    label: '4. BLUEBERRIES = SIDE TWIST',
    spoken: 'Number 4! Blueberries — side twist!',
    bgClass: 'bg-[#E0F2FE]',
    borderClass: 'border-[#38BDF8]',
    badgeBgClass: 'bg-[#0284C7]',
    activeRingClass: 'ring-[#0369A1]',
  },
  {
    num: 5,
    fruit: 'mango',
    pose: 'touch_toes',
    label: '5. MANGO = TOUCH YOUR TOES',
    spoken: 'Number 5! Mango — touch your toes!',
    bgClass: 'bg-[#FFEDD5]',
    borderClass: 'border-[#FB923C]',
    badgeBgClass: 'bg-[#EA580C]',
    activeRingClass: 'ring-[#C2410C]',
  },
  {
    num: 6,
    fruit: 'grapes',
    pose: 'look_lr',
    label: '6. GRAPES = LOOK LEFT, LOOK RIGHT',
    spoken: 'Number 6! Grapes — look left, look right!',
    bgClass: 'bg-[#F3E8FF]',
    borderClass: 'border-[#C084FC]',
    badgeBgClass: 'bg-[#9333EA]',
    activeRingClass: 'ring-[#7E22CE]',
  },
];

const SPEED_OPTIONS = [
  { id: 'normal', label: 'Normal', ms: 3400 },
  { id: 'fast', label: 'Fast', ms: 2200 },
  { id: 'turbo', label: 'Turbo!', ms: 1350 },
] as const;

type SpeedId = (typeof SPEED_OPTIONS)[number]['id'];

function speakCallout(text: string, enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-GB';
    utter.rate = 1.02;
    utter.pitch = 1.06;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech errors in unsupported/headless environments
  }
}

export const FruitWarmUpBoard: React.FC<{ onReveal?: () => void }> = ({ onReveal }) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [callerMode, setCallerMode] = useState<'sequence' | 'random'>('random');
  const [speed, setSpeed] = useState<SpeedId>('normal');
  const [voiceOn, setVoiceOn] = useState<boolean>(true);
  const [beatOn, setBeatOn] = useState<boolean>(false);
  const [frozen, setFrozen] = useState<boolean>(false);
  const [moveCount, setMoveCount] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const beatStepRef = useRef<number>(0);

  const triggerCard = useCallback(
    (idx: number) => {
      const card = FOLLOW_FRUIT_CARDS[idx];
      if (!card) return;
      setFrozen(false);
      setActiveIdx(idx);
      setMoveCount((c) => c + 1);
      SoundFX.playReveal();
      speakCallout(card.spoken, voiceOn);
      onReveal?.();
    },
    [voiceOn, onReveal],
  );

  // Auto-caller loop
  useEffect(() => {
    if (!isAutoPlaying || frozen) return;
    const ms = SPEED_OPTIONS.find((s) => s.id === speed)?.ms ?? 3400;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => {
        let nextIdx = (prev + 1) % FOLLOW_FRUIT_CARDS.length;
        if (callerMode === 'random') {
          const candidates = FOLLOW_FRUIT_CARDS.map((_, i) => i).filter((i) => i !== prev);
          nextIdx = candidates[Math.floor(Math.random() * candidates.length)];
        }
        const card = FOLLOW_FRUIT_CARDS[nextIdx];
        SoundFX.playReveal();
        speakCallout(card.spoken, voiceOn);
        setMoveCount((c) => c + 1);
        onReveal?.();
        return nextIdx;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [isAutoPlaying, frozen, callerMode, speed, voiceOn, onReveal]);

  // Clean Web Audio upbeat 4-beat classroom groove
  useEffect(() => {
    if (!beatOn || frozen) return;
    const Ctx =
      typeof window !== 'undefined'
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;
    if (!Ctx) return;

    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new Ctx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const bpmMs = speed === 'turbo' ? 340 : speed === 'fast' ? 430 : 520;
    const playStep = () => {
      try {
        const now = ctx.currentTime;
        const step = beatStepRef.current % 4;
        beatStepRef.current += 1;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (step === 0 || step === 2) {
          // Warm bass kick
          osc.type = 'sine';
          osc.frequency.setValueAtTime(step === 0 ? 140 : 120, now);
          osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          osc.start(now);
          osc.stop(now + 0.14);
        } else {
          // Crisp woodblock clap
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(step === 1 ? 660 : 780, now);
          osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
          osc.start(now);
          osc.stop(now + 0.08);
        }
      } catch {
        // ignore audio errors
      }
    };

    playStep();
    const id = window.setInterval(playStep, bpmMs);
    return () => window.clearInterval(id);
  }, [beatOn, frozen, speed]);

  // Cleanup speech/audio on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleToggleFreeze = () => {
    const next = !frozen;
    setFrozen(next);
    if (next) {
      SoundFX.playFreeze();
      speakCallout('Freeze! Hold your fruit pose!', voiceOn);
    } else {
      SoundFX.playClick();
    }
  };

  const activeCard = FOLLOW_FRUIT_CARDS[activeIdx];

  return (
    <div className="flex-1 grid grid-cols-[260px_1fr] gap-4 min-h-0">
      {/* LEFT: Smartboard Caller & Beat Control Deck */}
      <aside className="rounded-2xl bg-[#111C30] border border-slate-700/80 p-3.5 flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          {/* Active Now Preview Pill */}
          <div className="rounded-xl bg-slate-900/95 border border-slate-700 p-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
              <span>NOW CALLING</span>
              <span className="text-amber-300 font-bold">{moveCount} moves</span>
            </div>
            <p className="font-display text-sm font-bold text-white leading-snug">
              {frozen ? 'FROZEN! Hold your pose!' : activeCard.label}
            </p>
          </div>

          {/* Play / Pause Auto Caller */}
          <button
            type="button"
            onClick={() => {
              if (!isAutoPlaying) {
                setFrozen(false);
                SoundFX.playSuccess();
              } else {
                SoundFX.playClick();
              }
              setIsAutoPlaying((p) => !p);
            }}
            className={`w-full py-2.5 px-3 rounded-xl font-display text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              isAutoPlaying && !frozen
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
            }`}
          >
            {isAutoPlaying && !frozen ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause Auto Caller</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Start Auto Caller</span>
              </>
            )}
          </button>

          {/* Caller Order: Sequential vs Random */}
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                SoundFX.playClick();
                setCallerMode('sequence');
              }}
              className={`py-1.5 px-2 rounded-lg font-semibold cursor-pointer border ${
                callerMode === 'sequence'
                  ? 'bg-sky-500 text-slate-950 border-sky-400'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              1 → 6 Order
            </button>
            <button
              type="button"
              onClick={() => {
                SoundFX.playClick();
                setCallerMode('random');
              }}
              className={`py-1.5 px-2 rounded-lg font-semibold flex items-center justify-center gap-1 cursor-pointer border ${
                callerMode === 'random'
                  ? 'bg-sky-500 text-slate-950 border-sky-400'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Random</span>
            </button>
          </div>

          {/* Speed Control */}
          <div className="space-y-1">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wide">
              Call Speed
            </span>
            <div className="grid grid-cols-3 gap-1 text-xs">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    SoundFX.playClick();
                    setSpeed(opt.id);
                  }}
                  className={`py-1.5 rounded-lg font-bold cursor-pointer border ${
                    speed === opt.id
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Audio Beat & Voice Toggles */}
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                SoundFX.playClick();
                setBeatOn((b) => !b);
              }}
              className={`py-1.5 px-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 cursor-pointer border ${
                beatOn
                  ? 'bg-indigo-500/25 border-indigo-400 text-indigo-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>{beatOn ? 'Beat On' : 'Beat Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                SoundFX.playClick();
                setVoiceOn((v) => !v);
              }}
              className={`py-1.5 px-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 cursor-pointer border ${
                voiceOn
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{voiceOn ? 'Voice On' : 'Muted'}</span>
            </button>
          </div>
        </div>

        {/* Freeze & Reset Buttons */}
        <div className="space-y-1.5 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={handleToggleFreeze}
            className={`w-full py-2 px-3 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border transition-colors ${
              frozen
                ? 'bg-rose-500 hover:bg-rose-400 border-rose-300 text-white'
                : 'bg-sky-500/20 hover:bg-sky-500/30 border-sky-400/50 text-sky-200'
            }`}
          >
            <Snowflake className="w-4 h-4" />
            <span>{frozen ? 'Unfreeze & Resume!' : 'FREEZE! Check Poses'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              SoundFX.playClick();
              setIsAutoPlaying(false);
              setFrozen(false);
              setMoveCount(0);
              setActiveIdx(0);
            }}
            className="w-full py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Score</span>
          </button>
        </div>
      </aside>

      {/* RIGHT: Official YCPS Pastel 3x2 Board — MOVEMENT EXERCISE GAME: FOLLOW THE FRUIT! */}
      <div className="relative rounded-2xl bg-[#FFFDF4] border-4 border-[#FDE68A] p-3.5 flex flex-col justify-between shadow-xl overflow-hidden">
        {/* Top Centered Title Banner matching PPT Slide 5 */}
        <div className="mx-auto mb-2.5 px-6 py-1.5 rounded-lg bg-white border-2 border-slate-300 shadow-sm text-center shrink-0">
          <h3 className="font-display text-base font-extrabold tracking-wide text-slate-900 uppercase">
            MOVEMENT EXERCISE GAME: FOLLOW THE FRUIT!
          </h3>
        </div>

        {/* 3x2 Grid of 6 Exact Pastel Fruit Cards */}
        <div className="grid grid-cols-3 grid-rows-2 gap-3 flex-1 min-h-0">
          {FOLLOW_FRUIT_CARDS.map((card, idx) => {
            const isActive = idx === activeIdx && !frozen;
            return (
              <button
                key={card.num}
                type="button"
                onClick={() => triggerCard(idx)}
                className={`relative rounded-xl border-[3px] p-2.5 flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                  card.bgClass
                } ${card.borderClass} ${
                  isActive
                    ? `ring-4 ${card.activeRingClass} scale-[1.03] shadow-lg z-10`
                    : 'opacity-95 hover:opacity-100 hover:scale-[1.01]'
                }`}
              >
                {/* Fruit + Student Movement Pose Side-by-Side */}
                <div className="flex items-center justify-center gap-2.5 flex-1 w-full">
                  <FruitSvgIcon fruit={card.fruit} className="w-16 h-16 shrink-0 drop-shadow-sm" />
                  <ExercisePoseSvg pose={card.pose} className="w-16 h-16 shrink-0" />
                </div>

                {/* Exact Bold Caption Label */}
                <div className="w-full pt-1">
                  <span
                    className={`inline-block w-full px-1.5 py-0.5 rounded-md font-display text-[11px] font-extrabold tracking-tight leading-tight text-slate-950 ${
                      isActive ? 'bg-white/95 shadow-xs' : 'bg-white/65'
                    }`}
                  >
                    {card.label}
                  </span>
                </div>

                {/* Active Caller Dot */}
                {isActive && (
                  <span
                    className={`absolute -top-2 -right-2 w-6 h-6 rounded-full ${card.badgeBgClass} text-white font-mono text-xs font-bold flex items-center justify-center shadow`}
                  >
                    {card.num}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Freeze Overlay inside Board */}
        {frozen && (
          <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-6 anim-pop z-20">
            <div className="px-6 py-4 rounded-2xl bg-amber-400 border-4 border-white text-slate-950 shadow-2xl space-y-1">
              <p className="font-display text-4xl font-black tracking-tight">FREEZE!</p>
              <p className="text-sm font-bold">
                Hold your <span className="underline">{activeCard.label}</span> pose — +1 Class Point for statues!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
