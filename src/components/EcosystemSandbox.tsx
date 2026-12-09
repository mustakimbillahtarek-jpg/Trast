import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { Language } from '../types/game';
import { soundEngine } from '../utils/audio';

type StrategyType = 'copycat' | 'copykitten' | 'cheater' | 'cooperator' | 'grudger' | 'detective';

interface StrategyMeta {
  id: StrategyType;
  name: { bn: string; en: string };
  glyph: { bn: string; en: string };
  color: string;
  desc: { bn: string; en: string };
}

const STRATEGIES: StrategyMeta[] = [
  {
    id: 'copycat',
    name: { bn: 'কপি-ক্যাট', en: 'Copycat' },
    glyph: { bn: 'ক', en: 'Cc' },
    color: '#60A5FA',
    desc: {
      bn: 'প্রথমে সহযোগিতা, তারপর প্রতিপক্ষের শেষ চাল নকল',
      en: 'Starts Cooperate, then mirrors last move',
    },
  },
  {
    id: 'copykitten',
    name: { bn: 'ক্ষমাশীল', en: 'Copykitten' },
    glyph: { bn: 'ক্ষ', en: 'Ck' },
    color: '#F472B6',
    desc: {
      bn: 'পরপর দুবার প্রতারণা না করলে প্রতিশোধ নেয় না',
      en: 'Forgives one slip; retaliates after 2 cheats',
    },
  },
  {
    id: 'cheater',
    name: { bn: 'প্রতারক', en: 'Always Cheat' },
    glyph: { bn: 'প্র', en: 'Ch' },
    color: '#475569',
    desc: {
      bn: 'সবসময় প্রতারণা করে অন্যের সরলতার সুযোগ নেয়',
      en: 'Always defects to exploit trusting players',
    },
  },
  {
    id: 'cooperator',
    name: { bn: 'সহজ-সরল', en: 'Cooperator' },
    glyph: { bn: 'স', en: 'Co' },
    color: '#34D399',
    desc: {
      bn: 'নিঃশর্তভাবে সবাইকে বিশ্বাস ও সহযোগিতা করে',
      en: 'Always cooperates unconditionally',
    },
  },
  {
    id: 'grudger',
    name: { bn: 'অভিমানী', en: 'Grudger' },
    glyph: { bn: 'অ', en: 'Gr' },
    color: '#FBBF24',
    desc: {
      bn: 'একবার ধোঁকা খেলে আজীবন প্রতারণা করে',
      en: 'Cooperates until betrayed once—then cheats forever',
    },
  },
  {
    id: 'detective',
    name: { bn: 'ডিটেকটিভ', en: 'Detective' },
    glyph: { bn: 'ডি', en: 'De' },
    color: '#2DD4BF',
    desc: {
      bn: 'প্রথমে পরীক্ষা করে—পাল্টা না মারলে শোষণ করে',
      en: 'Tests C-D-C-C; exploits meek opponents',
    },
  },
];

interface Agent {
  id: number;
  strategy: StrategyType;
  score: number;
  reputation: number;
}

interface SandboxParams {
  noisePct: number;
  roundsPerMatch: number;
  coopReward: number;
  cheatTemptation: number;
  elimCount: number;
  repMemoryWeight: number;
}

const DEFAULT_PARAMS: SandboxParams = {
  noisePct: 5,
  roundsPerMatch: 7,
  coopReward: 3,
  cheatTemptation: 5,
  elimCount: 3,
  repMemoryWeight: 50,
};

function createInitialPopulation(): Agent[] {
  const agents: Agent[] = [];
  const counts: Record<StrategyType, number> = {
    copycat: 5,
    copykitten: 4,
    cheater: 5,
    cooperator: 4,
    grudger: 3,
    detective: 3,
  };
  let id = 0;
  (Object.keys(counts) as StrategyType[]).forEach((strat) => {
    for (let i = 0; i < counts[strat]; i++) {
      agents.push({ id: id++, strategy: strat, score: 0, reputation: strat === 'cheater' ? 30 : 75 });
    }
  });
  return agents;
}

function decideMove(
  strat: StrategyType,
  round: number,
  oppHistory: ('C' | 'D')[],
  oppReputation: number,
  repMemoryWeight: number
): 'C' | 'D' {
  if (round === 0 && repMemoryWeight > 20 && oppReputation < 42 && (strat === 'copycat' || strat === 'grudger')) {
    return 'D';
  }
  switch (strat) {
    case 'cooperator':
      return 'C';
    case 'cheater':
      return 'D';
    case 'copycat':
      return round === 0 ? 'C' : oppHistory[round - 1];
    case 'copykitten':
      if (round < 2) return 'C';
      return oppHistory[round - 1] === 'D' && oppHistory[round - 2] === 'D' ? 'D' : 'C';
    case 'grudger':
      return oppHistory.includes('D') ? 'D' : 'C';
    case 'detective': {
      const opening: ('C' | 'D')[] = ['C', 'D', 'C', 'C'];
      if (round < 4) return opening[round];
      const oppEverRetaliated = oppHistory.slice(0, 4).includes('D');
      return oppEverRetaliated ? oppHistory[round - 1] : 'D';
    }
  }
}

export const EcosystemSandbox: React.FC<{
  lang: Language;
  onBackHome: () => void;
  onGoToReport: () => void;
}> = ({ lang, onBackHome, onGoToReport }) => {
  const [params, setParams] = useState<SandboxParams>(DEFAULT_PARAMS);
  const [agents, setAgents] = useState<Agent[]>(() => createInitialPopulation());
  const [generation, setGeneration] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const [tab, setTab] = useState<'pop' | 'payoffs' | 'rules'>('pop');
  const [history, setHistory] = useState<Record<StrategyType, number>[]>(() => [
    countByStrategy(createInitialPopulation()),
  ]);

  function countByStrategy(list: Agent[]): Record<StrategyType, number> {
    const map: Record<StrategyType, number> = {
      copycat: 0,
      copykitten: 0,
      cheater: 0,
      cooperator: 0,
      grudger: 0,
      detective: 0,
    };
    list.forEach((a) => {
      map[a.strategy] += 1;
    });
    return map;
  }

  const stepGeneration = useCallback(() => {
    setAgents((prev) => {
      const pool = prev.map((a) => ({ ...a, score: 0 }));
      const n = pool.length;

      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = pool[i];
          const b = pool[j];
          const histA: ('C' | 'D')[] = [];
          const histB: ('C' | 'D')[] = [];

          for (let r = 0; r < params.roundsPerMatch; r++) {
            let moveA = decideMove(a.strategy, r, histB, b.reputation, params.repMemoryWeight);
            let moveB = decideMove(b.strategy, r, histA, a.reputation, params.repMemoryWeight);

            if (Math.random() * 100 < params.noisePct) moveA = moveA === 'C' ? 'D' : 'C';
            if (Math.random() * 100 < params.noisePct) moveB = moveB === 'C' ? 'D' : 'C';

            histA.push(moveA);
            histB.push(moveB);

            if (moveA === 'C' && moveB === 'C') {
              a.score += params.coopReward;
              b.score += params.coopReward;
            } else if (moveA === 'D' && moveB === 'C') {
              a.score += params.cheatTemptation;
              b.score -= 1;
            } else if (moveA === 'C' && moveB === 'D') {
              a.score -= 1;
              b.score += params.cheatTemptation;
            }
          }

          const coopRateA = histA.filter((m) => m === 'C').length / Math.max(1, histA.length);
          const coopRateB = histB.filter((m) => m === 'C').length / Math.max(1, histB.length);
          a.reputation = Math.round(a.reputation * 0.6 + coopRateA * 100 * 0.4);
          b.reputation = Math.round(b.reputation * 0.6 + coopRateB * 100 * 0.4);
        }
      }

      const sorted = [...pool].sort((x, y) => x.score - y.score);
      const k = Math.min(params.elimCount, Math.floor(n / 3));
      const survivors = sorted.slice(k);
      const topBreeders = sorted.slice(n - k);

      const nextGen: Agent[] = [
        ...survivors,
        ...topBreeders.map((winner, idx) => ({
          id: sorted[idx].id,
          strategy: winner.strategy,
          score: 0,
          reputation: winner.reputation,
        })),
      ].sort((x, y) => x.id - y.id);

      setHistory((h) => [...h.slice(-24), countByStrategy(nextGen)]);
      return nextGen;
    });
    setGeneration((g) => g + 1);
  }, [params]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      stepGeneration();
    }, 600);
    return () => window.clearInterval(timer);
  }, [running, stepGeneration]);

  const resetSandbox = (nextParams?: SandboxParams) => {
    soundEngine.playClick();
    setRunning(false);
    if (nextParams) setParams(nextParams);
    const fresh = createInitialPopulation();
    setAgents(fresh);
    setGeneration(0);
    setHistory([countByStrategy(fresh)]);
  };

  const counts = countByStrategy(agents);
  const dominant = STRATEGIES.reduce((best, s) => (counts[s.id] > counts[best.id] ? s : best), STRATEGIES[0]);

  return (
    <div className="space-y-6">
      <div className="bg-white border-2 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_#0F172A] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => {
              soundEngine.playClick();
              onBackHome();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-900 bg-white border-2 border-slate-900 border-b-4 rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'bn' ? 'হোমে ফিরুন' : 'Back to Home'}</span>
          </button>

          <div className="flex flex-wrap gap-2">
          <button
            onClick={() =>
              resetSandbox({
                noisePct: 2,
                roundsPerMatch: 2,
                coopReward: 2,
                cheatTemptation: 6,
                elimCount: 4,
                repMemoryWeight: 10,
              })
            }
            className="px-3 py-1.5 text-xs font-bold bg-white border-2 border-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            {lang === 'bn' ? 'স্বল্পমেয়াদী লোভ' : 'Short-Term Greed'}
          </button>
          <button
            onClick={() =>
              resetSandbox({
                noisePct: 16,
                roundsPerMatch: 9,
                coopReward: 3,
                cheatTemptation: 5,
                elimCount: 3,
                repMemoryWeight: 60,
              })
            }
            className="px-3 py-1.5 text-xs font-bold bg-white border-2 border-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            {lang === 'bn' ? 'উচ্চ ভুল বোঝাবুঝি' : 'High Noise'}
          </button>
          <button
            onClick={() =>
              resetSandbox({
                noisePct: 3,
                roundsPerMatch: 10,
                coopReward: 4,
                cheatTemptation: 5,
                elimCount: 3,
                repMemoryWeight: 85,
              })
            }
            className="px-3 py-1.5 text-xs font-bold bg-white border-2 border-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            {lang === 'bn' ? 'বিশ্বাসের সমাজ' : 'High-Trust World'}
          </button>
        </div>
        </div>

        <div className="border-t-2 border-slate-200 pt-4">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'bn'
              ? `স্যান্ডবক্স টুর্নামেন্ট · প্রজন্ম ${generation}`
              : `SANDBOX TOURNAMENT · Generation ${generation}`}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
            {lang === 'bn' ? 'সমাজ ও বাজারে কারা টিকে থাকে?' : 'Sandbox Mode: Evolve Your Own Society'}
          </h2>
        </div>
      </div>

      {/* Nicky Case Sandbox 2-Column Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Tournament Peep Ring + Controls */}
        <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_#0F172A] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-slate-900">
              {lang === 'bn' ? 'শীর্ষে: ' : 'Leading: '}
              <span>{dominant.name[lang]} ({counts[dominant.id]}/24)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setRunning((r) => !r);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-xs font-bold rounded-lg active:translate-y-0.5 cursor-pointer"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{running ? (lang === 'bn' ? 'থামান' : 'Pause') : lang === 'bn' ? 'শুরু করুন' : 'Play'}</span>
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  stepGeneration();
                }}
                className="inline-flex items-center gap-1 px-3 py-2 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-xs font-bold rounded-lg active:translate-y-0.5 cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'ধাপ' : 'Step'}</span>
              </button>
              <button
                onClick={() => resetSandbox(DEFAULT_PARAMS)}
                aria-label="Reset"
                className="p-2 bg-white border-2 border-slate-900 border-b-4 text-slate-900 rounded-lg active:translate-y-0.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border-2 border-slate-200 bg-[#FAFAFA] p-2">
            <svg viewBox="0 0 420 290" className="w-full h-auto">
              {/* Tournament Ring Edges */}
              {agents.map((a, idx) => {
                const angleA = (idx / agents.length) * Math.PI * 2 - Math.PI / 2;
                const x1 = 210 + Math.cos(angleA) * 114;
                const y1 = 145 + Math.sin(angleA) * 105;
                const nextIdx = (idx + 7) % agents.length;
                const angleB = (nextIdx / agents.length) * Math.PI * 2 - Math.PI / 2;
                const x2 = 210 + Math.cos(angleB) * 114;
                const y2 = 145 + Math.sin(angleB) * 105;
                return (
                  <line
                    key={`edge-${a.id}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#CBD5E1"
                    strokeWidth="1"
                  />
                );
              })}

              {/* 24 Mini Peep Characters in a Circle */}
              {agents.map((a, idx) => {
                const meta = STRATEGIES.find((s) => s.id === a.strategy)!;
                const angle = (idx / agents.length) * Math.PI * 2 - Math.PI / 2;
                const cx = 210 + Math.cos(angle) * 114;
                const cy = 145 + Math.sin(angle) * 105;
                return (
                  <g key={a.id}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="14"
                      fill={meta.color}
                      stroke="#18181B"
                      strokeWidth="2.4"
                    />
                    <circle cx={cx - 4} cy={cy - 3} r="1.8" fill="#18181B" />
                    <circle cx={cx + 4} cy={cy - 3} r="1.8" fill="#18181B" />
                    <path
                      d={a.strategy === 'cheater' ? `M ${cx - 4} ${cy + 5} L ${cx + 4} ${cy + 3}` : `M ${cx - 4} ${cy + 3} Q ${cx} ${cy + 7} ${cx + 4} ${cy + 3}`}
                      stroke="#18181B"
                      strokeWidth="1.6"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              <text x="210" y="140" textAnchor="middle" fill="#18181B" fontSize="14" fontWeight="800">
                {lang === 'bn' ? `প্রজন্ম ${generation}` : `Gen ${generation}`}
              </text>
              <text x="210" y="158" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">
                {dominant.name[lang]}
              </text>
            </svg>
          </div>

          {/* Evolution Curve */}
          <svg viewBox="0 0 400 95" className="w-full h-24 bg-[#FAFAFA] rounded-lg border-2 border-slate-200">
            {STRATEGIES.map((s) => {
              if (history.length < 2) return null;
              const pts = history
                .map((h, i) => {
                  const x = (i / Math.max(1, history.length - 1)) * 380 + 10;
                  const y = 86 - (h[s.id] / 24) * 72;
                  return `${x},${y}`;
                })
                .join(' ');
              return <polyline key={s.id} fill="none" stroke={s.color} strokeWidth="3" points={pts} />;
            })}
          </svg>
        </div>

        {/* Right: Nicky Case Tabbed Control Panel (Population / Payoffs / Rules) */}
        <div className="lg:col-span-5 bg-white border-2 border-slate-900 rounded-2xl overflow-hidden shadow-[4px_4px_0px_#0F172A]">
          <div className="grid grid-cols-3 border-b-2 border-slate-900 bg-slate-100 text-xs font-bold">
            <button
              onClick={() => setTab('pop')}
              className={`py-3 cursor-pointer ${tab === 'pop' ? 'bg-white text-slate-900' : 'text-slate-500'}`}
            >
              {lang === 'bn' ? 'জনসংখ্যা' : 'Population'}
            </button>
            <button
              onClick={() => setTab('payoffs')}
              className={`py-3 border-x-2 border-slate-900 cursor-pointer ${tab === 'payoffs' ? 'bg-white text-slate-900' : 'text-slate-500'}`}
            >
              {lang === 'bn' ? 'পুরস্কার' : 'Payoffs'}
            </button>
            <button
              onClick={() => setTab('rules')}
              className={`py-3 cursor-pointer ${tab === 'rules' ? 'bg-white text-slate-900' : 'text-slate-500'}`}
            >
              {lang === 'bn' ? 'নিয়মাবলি' : 'Rules'}
            </button>
          </div>

          <div className="p-5 space-y-5">
            {tab === 'pop' && (
              <div className="space-y-3">
                {STRATEGIES.map((s) => {
                  const count = counts[s.id];
                  const pct = Math.round((count / 24) * 100);
                  return (
                    <div key={s.id} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="flex items-center gap-2">
                          <span
                            className="inline-block w-3.5 h-3.5 rounded-full border border-slate-900"
                            style={{ backgroundColor: s.color }}
                          />
                          <span>{s.name[lang]}</span>
                        </span>
                        <span className="font-mono-num">{count}/24</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 border border-slate-300 rounded-full overflow-hidden">
                        <div className="h-full" style={{ width: `${pct}%`, backgroundColor: s.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'payoffs' && (
              <div className="space-y-4">
                <SliderControl
                  label={lang === 'bn' ? 'পারস্পরিক সহযোগিতার পুরস্কার' : 'Both Cooperate Reward'}
                  valueDisplay={`+${params.coopReward}`}
                  min={1}
                  max={5}
                  step={1}
                  value={params.coopReward}
                  onChange={(v) => setParams((p) => ({ ...p, coopReward: v }))}
                />
                <SliderControl
                  label={lang === 'bn' ? 'প্রতারণার লোভ (Temptation)' : 'Temptation to Cheat'}
                  valueDisplay={`+${params.cheatTemptation}`}
                  min={2}
                  max={7}
                  step={1}
                  value={params.cheatTemptation}
                  onChange={(v) => setParams((p) => ({ ...p, cheatTemptation: v }))}
                />
              </div>
            )}

            {tab === 'rules' && (
              <div className="space-y-4">
                <SliderControl
                  label={lang === 'bn' ? 'ভুল বোঝাবুঝির হার (Noise)' : 'Miscommunication (Noise)'}
                  valueDisplay={`${params.noisePct}%`}
                  min={0}
                  max={25}
                  step={1}
                  value={params.noisePct}
                  onChange={(v) => setParams((p) => ({ ...p, noisePct: v }))}
                />
                <SliderControl
                  label={lang === 'bn' ? 'প্রতি ম্যাচের রাউন্ড সংখ্যা' : 'Rounds per Match'}
                  valueDisplay={`${params.roundsPerMatch}`}
                  min={1}
                  max={12}
                  step={1}
                  value={params.roundsPerMatch}
                  onChange={(v) => setParams((p) => ({ ...p, roundsPerMatch: v }))}
                />
                <SliderControl
                  label={lang === 'bn' ? 'নেটওয়ার্ক সুনাম স্মৃতি' : 'Reputation Memory'}
                  valueDisplay={`${params.repMemoryWeight}%`}
                  min={0}
                  max={100}
                  step={10}
                  value={params.repMemoryWeight}
                  onChange={(v) => setParams((p) => ({ ...p, repMemoryWeight: v }))}
                />
                <SliderControl
                  label={lang === 'bn' ? 'প্রজন্ম প্রতি পরিবর্তন' : 'Eliminate & Reproduce'}
                  valueDisplay={`${params.elimCount}`}
                  min={1}
                  max={5}
                  step={1}
                  value={params.elimCount}
                  onChange={(v) => setParams((p) => ({ ...p, elimCount: v }))}
                />
              </div>
            )}

            <button
              onClick={() => {
                soundEngine.playClick();
                onGoToReport();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 cursor-pointer"
            >
              <span>{lang === 'bn' ? 'চূড়ান্ত রিপোর্ট দেখুন' : 'View Final Report'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SliderControl: React.FC<{
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
}> = ({ label, valueDisplay, min, max, step, value, onChange }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between text-xs font-semibold">
      <span className="text-slate-700">{label}</span>
      <span className="font-mono-num text-slate-900">{valueDisplay}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full game-slider"
    />
  </div>
);
