import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Handshake,
  RotateCcw,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  BodyLanguageState,
  DecisionLogItem,
  Language,
  PlayerProgress,
  PsychDimensionScores,
  PsychModuleId,
} from '../types/game';
import { BODY_LANGUAGE_CUES, HumanCharacter, PEEPS } from './HumanCharacter';
import { TrustMachineStage } from './TrustMachineStage';
import { soundEngine } from '../utils/audio';
import { formatMoney } from '../utils/storage';

interface PsychologyLabProps {
  lang: Language;
  activeModule: PsychModuleId;
  progress: PlayerProgress;
  onSelectModule: (id: PsychModuleId) => void;
  onBackHome: () => void;
  onRecordOutcome: (payload: {
    moduleId: string;
    capitalDelta: number;
    reputationDelta: number;
    psychUpdate: Partial<PsychDimensionScores>;
    logItem: DecisionLogItem;
    memoryUpdate?: Record<string, 'trusted' | 'betrayed' | 'forgiven' | 'cautious'>;
  }) => void;
  onGoToBusiness: () => void;
}

const MODULES: {
  id: PsychModuleId;
  num: string;
  title: { bn: string; en: string };
  subtitle: { bn: string; en: string };
}[] = [
  {
    id: 'loss_aversion',
    num: '01',
    title: { bn: 'ক্ষতির ভয় (Loss Aversion)', en: 'Loss Aversion' },
    subtitle: {
      bn: 'একই গাণিতিক সুযোগ লাভ ও ক্ষতির ফ্রেমে কীভাবে সিদ্ধান্ত পাল্টে দেয়।',
      en: 'How identical odds flip your choices under Gain vs. Loss framing.',
    },
  },
  {
    id: 'sunk_cost',
    num: '02',
    title: { bn: 'ডুবন্ত মায়া (Sunk Cost)', en: 'Sunk Cost Fallacy' },
    subtitle: {
      bn: 'অতীতের ডুবন্ত টাকা বাঁচাতে গিয়ে মানুষ কীভাবে আরও ক্ষতি ডেকে আনে।',
      en: 'Why chasing unrecoverable past costs burns future capital.',
    },
  },
  {
    id: 'confirmation_bias',
    num: '03',
    title: { bn: 'বিশ্বাসের ফাঁদ (Confirmation Bias)', en: 'Confirmation Bias' },
    subtitle: {
      bn: 'নিজের পছন্দের প্রমাণের বদলে বিরোধী তথ্য ও বডি ল্যাঙ্গুয়েজ যাচাই করুন।',
      en: 'Check disconfirming evidence and micro-expressions before signing.',
    },
  },
  {
    id: 'social_proof',
    num: '04',
    title: { bn: 'ভিড়ের চাপ (Social Proof & Herd)', en: 'Social Proof & Herd' },
    subtitle: {
      bn: '“সবাই করছে” — বাজারের হুজুগ নাকি আসল সুযোগ? অডিট করে দেখুন।',
      en: 'Test crowd mania against fundamental reality checks.',
    },
  },
  {
    id: 'anchoring',
    num: '05',
    title: { bn: 'প্রথম সংখ্যার ফাঁদ (Anchoring)', en: 'Anchoring & Framing' },
    subtitle: {
      bn: 'উচ্চ শুরুর দাম ভেঙে বিক্রেতার চোখ-মুখ দেখে আসল সীমা খুঁজে নিন।',
      en: 'Break past the high anchor and read walk-away body language.',
    },
  },
  {
    id: 'iterated_trust',
    num: '06',
    title: { bn: 'বিশ্বাস, প্রতারণা ও ক্ষমা (Trust Machine)', en: 'Trust, Betrayal & Noise' },
    subtitle: {
      bn: '৫ স্বভাবের মানুষের সাথে কয়েন মেশিন ও ভুল বোঝাবুঝির আসল গেম থিওরি।',
      en: 'Play the Coin Machine against 5 personalities with real miscommunication.',
    },
  },
];

export const PsychologyLab: React.FC<PsychologyLabProps> = ({
  lang,
  activeModule,
  progress,
  onSelectModule,
  onBackHome,
  onRecordOutcome,
  onGoToBusiness,
}) => {
  const [replayKey, setReplayKey] = useState<number>(0);

  const currentIdx = MODULES.findIndex((m) => m.id === activeModule);
  const currentMeta = MODULES[currentIdx >= 0 ? currentIdx : 0];
  const prevModule = currentIdx > 0 ? MODULES[currentIdx - 1] : null;
  const nextModule = currentIdx < MODULES.length - 1 ? MODULES[currentIdx + 1] : null;
  const isCompleted = progress.completedPsychIds.includes(activeModule);

  const goModule = (id: PsychModuleId) => {
    soundEngine.playClick();
    setReplayKey(0);
    onSelectModule(id);
  };

  const handleReplay = () => {
    soundEngine.playClick();
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="space-y-6">
      {/* Dedicated Single-Screen Top Header */}
      <div className="bg-white border-2 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_#0F172A] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-900 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'রিসেট দৃশ্য' : 'Replay Scene'}</span>
            </button>

            {prevModule && (
              <button
                onClick={() => goModule(prevModule.id)}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-slate-800 bg-white border-2 border-slate-900 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{prevModule.num}</span>
              </button>
            )}

            {nextModule ? (
              <button
                onClick={() => goModule(nextModule.id)}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-slate-900 bg-[#FBBF24] border-2 border-slate-900 rounded-xl hover:bg-amber-300 cursor-pointer"
              >
                <span>
                  {lang === 'bn' ? `পরবর্তী (${nextModule.num})` : `Next (${nextModule.num})`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onGoToBusiness();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-900 bg-[#FBBF24] border-2 border-slate-900 border-b-4 rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'বিজনেস মডেলে যান' : 'Go to Business'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="border-t-2 border-slate-200 pt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <span className="font-mono-num">
                {lang === 'bn' ? `সাইকোলজি ${currentMeta.num}/০৬` : `Psychology ${currentMeta.num}/06`}
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-emerald-700 normal-case">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'সম্পন্ন' : 'Completed'}</span>
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {currentMeta.title[lang]}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{currentMeta.subtitle[lang]}</p>
          </div>

          <div className="text-xs font-bold text-slate-600 font-mono-num">
            {lang === 'bn'
              ? `মোট সম্পন্ন: ${progress.completedPsychIds.length}/৬`
              : `Completed: ${progress.completedPsychIds.length}/6`}
          </div>
        </div>
      </div>

      {activeModule === 'loss_aversion' && (
        <LossAversionScene
          key={`loss-${replayKey}`}
          lang={lang}
          onComplete={(delta, rep, score, log) =>
            onRecordOutcome({
              moduleId: 'loss_aversion',
              capitalDelta: delta,
              reputationDelta: rep,
              psychUpdate: { lossAversion: score },
              logItem: log,
            })
          }
          onReplay={handleReplay}
          onNext={() => goModule('sunk_cost')}
        />
      )}

      {activeModule === 'sunk_cost' && (
        <SunkCostScene
          key={`sunk-${replayKey}`}
          lang={lang}
          onComplete={(delta, rep, score, log) =>
            onRecordOutcome({
              moduleId: 'sunk_cost',
              capitalDelta: delta,
              reputationDelta: rep,
              psychUpdate: { sunkCost: score },
              logItem: log,
            })
          }
          onReplay={handleReplay}
          onNext={() => goModule('confirmation_bias')}
        />
      )}

      {activeModule === 'confirmation_bias' && (
        <ConfirmationBiasScene
          key={`bias-${replayKey}`}
          lang={lang}
          onComplete={(delta, rep, score, log) =>
            onRecordOutcome({
              moduleId: 'confirmation_bias',
              capitalDelta: delta,
              reputationDelta: rep,
              psychUpdate: { confirmationBias: score },
              logItem: log,
            })
          }
          onReplay={handleReplay}
          onNext={() => goModule('social_proof')}
        />
      )}

      {activeModule === 'social_proof' && (
        <SocialProofScene
          key={`herd-${replayKey}`}
          lang={lang}
          onComplete={(delta, rep, score, log) =>
            onRecordOutcome({
              moduleId: 'social_proof',
              capitalDelta: delta,
              reputationDelta: rep,
              psychUpdate: { herdResistance: score },
              logItem: log,
            })
          }
          onReplay={handleReplay}
          onNext={() => goModule('anchoring')}
        />
      )}

      {activeModule === 'anchoring' && (
        <AnchoringScene
          key={`anchor-${replayKey}`}
          lang={lang}
          onComplete={(delta, rep, score, log) =>
            onRecordOutcome({
              moduleId: 'anchoring',
              capitalDelta: delta,
              reputationDelta: rep,
              psychUpdate: { anchoringResistance: score },
              logItem: log,
            })
          }
          onReplay={handleReplay}
          onNext={() => goModule('iterated_trust')}
        />
      )}

      {activeModule === 'iterated_trust' && (
        <IteratedTrustScene
          key={`ipd-${replayKey}`}
          lang={lang}
          reputation={progress.reputation}
          onComplete={(delta, rep, score, log, memoryUpdate) =>
            onRecordOutcome({
              moduleId: 'iterated_trust',
              capitalDelta: delta,
              reputationDelta: rep,
              psychUpdate: { reciprocity: score },
              logItem: log,
              memoryUpdate,
            })
          }
          onReplay={handleReplay}
          onNext={onGoToBusiness}
        />
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. LOSS AVERSION SCENE                                                     */
/* -------------------------------------------------------------------------- */
const LossAversionScene: React.FC<{
  lang: Language;
  onComplete: (delta: number, rep: number, score: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, onComplete, onReplay, onNext }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [round1Choice, setRound1Choice] = useState<'safe' | 'risk' | null>(null);
  const [round2Choice, setRound2Choice] = useState<'safe' | 'risk' | null>(null);
  const [riskAlloc, setRiskAlloc] = useState<number>(40);
  const [totalDelta, setTotalDelta] = useState<number>(0);

  const bodyLanguage: BodyLanguageState =
    step === 1
      ? 'calm'
      : step === 2
      ? 'fidget_fingers'
      : step === 3
      ? riskAlloc > 70
        ? 'avert_eyes'
        : riskAlloc < 30
        ? 'scratch_head'
        : 'confident'
      : 'warm_smile';

  const dialogue =
    lang === 'bn'
      ? step === 1
        ? 'আজকের চালানে আপনার সামনে দুটো পথ। নিশ্চিত ৩,০০০ টাকা নেবেন, নাকি ৫০-৫০ ভাগ্যে ৮,০০০ টাকার ঝুঁকি নেবেন?'
        : step === 2
        ? 'ধরুন চুক্তির শুরুতেই ৮,০০০ টাকা অগ্রিম দিয়েছিলাম। এখন বাজারে দাম পড়ায় ৫,০০০ টাকা নিশ্চিত কেটে রাখা হবে—অথবা মুদ্রা ছুড়ে দেখুন, হয় পুরো ৮,০০০ যাবে নয়তো কিছুই কাটবে না!'
        : step === 3
        ? `এবার ১০,০০০ টাকার পুঁজি স্লাইডারে ভাগ করুন। ${riskAlloc}% ঝুঁকিপূর্ণ পার্টনারশিপে দিলে কেমন হয়?`
        : 'মানুষ একই অঙ্কের লাভের চেয়ে ক্ষতিকে দ্বিগুণ বেশি ভয় পায়—এটাই Loss Aversion!'
      : step === 1
      ? 'Two paths on today’s shipment: take a guaranteed +$3,000, or flip a 50/50 coin for +$8,000 or $0?'
      : step === 2
      ? 'Now imagine you were fronted $8,000, and market drop threatens a loss. Lose $5,000 for sure (keep $3,000), OR flip 50/50 to lose all $8,000 or lose nothing!'
      : step === 3
      ? `Allocate your $10,000 stake on the slider. Putting ${riskAlloc}% into the risky venture—how does that feel?`
      : 'Losses loom twice as large as equivalent gains—that is Loss Aversion in action!';

  const handleR1 = (choice: 'safe' | 'risk') => {
    soundEngine.playClick();
    setRound1Choice(choice);
    const outcome = choice === 'safe' ? 3000 : Math.random() < 0.5 ? 8000 : 0;
    if (outcome > 0) soundEngine.playCoinGain();
    else soundEngine.playWhisperAlert();
    setTotalDelta((p) => p + outcome);
    setStep(2);
  };

  const handleR2 = (choice: 'safe' | 'risk') => {
    soundEngine.playClick();
    setRound2Choice(choice);
    const outcome = choice === 'safe' ? 3000 : Math.random() < 0.5 ? 8000 : 0;
    if (outcome > 0) soundEngine.playCoinGain();
    else soundEngine.playBetrayal();
    setTotalDelta((p) => p + outcome);
    setStep(3);
  };

  const handleR3 = () => {
    const safePart = ((100 - riskAlloc) / 100) * 10000 * 0.15;
    const riskPart = (riskAlloc / 100) * 10000 * (Math.random() < 0.55 ? 0.45 : -0.3);
    const delta = Math.round(totalDelta + safePart + riskPart);
    setTotalDelta(delta);
    if (delta >= 5000) soundEngine.playTrustHarmony();
    else soundEngine.playWhisperAlert();

    const consistent = round1Choice === round2Choice;
    const balanceBonus = riskAlloc >= 30 && riskAlloc <= 65 ? 25 : 10;
    const score = Math.min(98, (consistent ? 70 : 42) + balanceBonus);

    onComplete(delta, consistent ? 4 : 1, score, {
      id: `loss-${Date.now()}`,
      category: 'psychology',
      title: { bn: 'ক্ষতির ভয় (Loss Aversion)', en: 'Loss Aversion' },
      choice: consistent
        ? { bn: 'লাভ ও ক্ষতি—উভয় ফ্রেমেই স্থির সিদ্ধান্ত', en: 'Consistent across Gain & Loss frames' }
        : { bn: 'ক্ষতির ভয়ে আচরণ বদলে গেছে', en: 'Shifted to risk-seeking under Loss framing' },
      capitalDelta: delta,
      reputationDelta: consistent ? 4 : 1,
      insight: consistent
        ? {
            bn: 'আপনি আবেগের চেয়ে সম্ভাব্য গাণিতিক মানকে গুরুত্ব দিয়েছেন।',
            en: 'You prioritized mathematical expected value over emotional framing.',
          }
        : {
            bn: 'লাভের সময় নিরাপদ পথ বেছে নিয়েও ক্ষতির ফ্রেমে পড়তেই ঝুঁকি নিয়েছেন।',
            en: 'You played safe for gains, then gambled recklessly just to avoid a sure loss.',
          },
    });
    setStep(4);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter characterId="tarek" bodyLanguage={bodyLanguage} lang={lang} dialogue={dialogue} />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-6">
        <div className="flex items-center justify-between border-b-2 border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'bn' ? `দৃশ্য ০১ · ধাপ ${step}/৪` : `Scene 01 · Step ${step}/4`}
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              {lang === 'bn' ? 'লাভের আশা বনাম ক্ষতির আতঙ্ক' : 'Gain Hopes vs. Loss Panic'}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">{lang === 'bn' ? 'চলমান ফলাফল' : 'Running Total'}</p>
            <p className="text-lg font-bold font-mono-num text-emerald-700">{formatMoney(totalDelta, lang)}</p>
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'প্রথম চুক্তি (লাভের উপস্থাপন): একটি নিশ্চিত লাভ এবং অন্যটি ৫০-৫০ ঝুঁকিপূর্ণ।'
                : 'Round 1 (Gain Frame): One guaranteed profit vs. a 50/50 high-upside gamble.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => handleR1('safe')}
                className="p-4 text-left bg-emerald-50/60 border-2 border-slate-900 border-b-4 rounded-xl hover:bg-emerald-100/80 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold text-emerald-700 mb-1">
                  {lang === 'bn' ? 'নিশ্চিত পথ' : 'Guaranteed Path'}
                </div>
                <div className="text-base font-bold text-slate-900">
                  {lang === 'bn' ? 'নিশ্চিত +৳৩,০০০ লাভ' : 'Guaranteed +$3,000'}
                </div>
                <p className="text-xs text-slate-600 mt-2">
                  {lang === 'bn' ? '১০০% নিশ্চয়তা, কোনো লোকসানের ভয় নেই।' : '100% certainty, zero downside.'}
                </p>
              </button>
              <button
                onClick={() => handleR1('risk')}
                className="p-4 text-left bg-amber-50/60 border-2 border-slate-900 border-b-4 rounded-xl hover:bg-amber-100/80 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold text-amber-800 mb-1">
                  {lang === 'bn' ? 'ঝুঁকিপূর্ণ পথ' : 'Risky Gamble'}
                </div>
                <div className="text-base font-bold text-slate-900">
                  {lang === 'bn' ? '৫০% +৳৮,০০০ · ৫০% ৳০' : '50% +$8,000 · 50% $0'}
                </div>
                <p className="text-xs text-slate-600 mt-2">
                  {lang === 'bn' ? 'গড় মান বেশি, তবে খালি হাতে ফেরার ঝুঁকি আছে।' : 'Higher expected value, risk of zero.'}
                </p>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'দ্বিতীয় চুক্তি (ক্ষতির উপস্থাপন): আপনার হাতে থাকা অগ্রিম থেকে এখন লোকসান সামলাতে হবে। লক্ষ্য করুন—গাণিতিক অঙ্কটা আগের মতোই!'
                : 'Round 2 (Loss Frame): Identical underlying math, reframed as losing part of an $8,000 advance!'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => handleR2('safe')}
                className="p-4 text-left bg-white border-2 border-slate-900 border-b-4 rounded-xl hover:bg-slate-50 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold text-slate-600 mb-1">
                  {lang === 'bn' ? 'নিশ্চিত ক্ষতি মানুন' : 'Accept Sure Loss'}
                </div>
                <div className="text-base font-bold text-slate-900">
                  {lang === 'bn' ? 'নিশ্চিত ৳৫,০০০ ক্ষতি (বাকি ৳৩,০০০)' : 'Sure -$5,000 loss (keep $3,000)'}
                </div>
              </button>
              <button
                onClick={() => handleR2('risk')}
                className="p-4 text-left bg-red-50/60 border-2 border-slate-900 border-b-4 rounded-xl hover:bg-red-100/80 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold text-red-700 mb-1">
                  {lang === 'bn' ? 'ক্ষতি এড়ানোর বাজি' : 'Gamble to Avoid Loss'}
                </div>
                <div className="text-base font-bold text-slate-900">
                  {lang === 'bn' ? '৫০% ৳০ ক্ষতি · ৫০% পুরো ৳৮,০০০ ক্ষতি' : '50% lose $0 · 50% lose all $8,000'}
                </div>
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <p className="text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'চূড়ান্ত বরাদ্দ: পুঁজির কত শতাংশ ঝুঁকিপূর্ণ ব্যবসায় দেবেন? তারেক সাহেবের হাত ও চোখের ভঙ্গি লক্ষ্য করুন।'
                : 'Final Stake: Slide to split your capital between safety and risk while watching Tarek’s body language.'}
            </p>
            <div className="bg-[#FAFAFA] border-2 border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex justify-between text-sm font-bold text-slate-900">
                <span>{lang === 'bn' ? `ঝুঁকিপূর্ণ অংশ: ${riskAlloc}%` : `Risk Allocation: ${riskAlloc}%`}</span>
                <span className="font-mono-num">{formatMoney((riskAlloc / 100) * 10000, lang)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={riskAlloc}
                onChange={(e) => setRiskAlloc(Number(e.target.value))}
                className="w-full game-slider"
              />
            </div>
            <button
              onClick={handleR3}
              className="w-full py-3 px-4 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 transition-all cursor-pointer"
            >
              {lang === 'bn' ? 'চূড়ান্ত সিদ্ধান্ত নিশ্চিত করুন' : 'Lock Final Allocation'}
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl space-y-2">
              <h4 className="font-bold text-slate-900">
                {lang === 'bn' ? 'মনস্তাত্ত্বিক বিশ্লেষণ' : 'Psychological Breakdown'}
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed">
                {lang === 'bn'
                  ? round1Choice === 'safe' && round2Choice === 'risk'
                    ? 'আপনি খাঁটি Loss Aversion দেখিয়েছেন! লাভের সময় নিশ্চিত পথ নিলেও ক্ষতির ফ্রেমে পড়তেই বড় ঝুঁকি নিয়েছেন।'
                    : round1Choice === round2Choice
                    ? 'চমৎকার স্থিরতা! লাভ বা ক্ষতি—শব্দের মোড়ক আপনার বিচারবুদ্ধি নড়াতে পারেনি।'
                    : 'মনে রাখবেন, হারানোর ব্যথা পাওয়ার আনন্দের চেয়ে মানুষের মনে প্রায় ২ গুণ তীব্র হয়।'
                  : round1Choice === 'safe' && round2Choice === 'risk'
                  ? 'Classic Loss Aversion! You played it safe when framed as a gain, yet gambled recklessly when framed as a loss.'
                  : round1Choice === round2Choice
                  ? 'Steady rationality! Word framing did not shake your underlying calculation.'
                  : 'Remember: psychologically, losing hurts roughly twice as much as an equivalent gain feels good.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পরবর্তী দৃশ্য: ডুবন্ত মায়া' : 'Next: Sunk Cost Fallacy'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onReplay}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'bn' ? 'আবার খেলুন' : 'Replay'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. SUNK COST FALLACY SCENE                                                 */
/* -------------------------------------------------------------------------- */
const SunkCostScene: React.FC<{
  lang: Language;
  onComplete: (delta: number, rep: number, score: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, onComplete, onReplay, onNext }) => {
  const [month, setMonth] = useState<number>(1);
  const [sunkMoney, setSunkMoney] = useState<number>(50000);
  const [addedThisSession, setAddedThisSession] = useState<number>(0);
  const [finished, setFinished] = useState<'pivoted' | 'exhausted' | null>(null);

  const viabilityByMonth = [42, 26, 14, 7];
  const currentViability = viabilityByMonth[Math.min(month - 1, 3)];

  const bodyLang: BodyLanguageState =
    finished === 'pivoted'
      ? 'warm_smile'
      : finished === 'exhausted'
      ? 'shocked'
      : month === 1
      ? 'scratch_head'
      : month === 2
      ? 'fidget_fingers'
      : 'avert_eyes';

  const dialogues = {
    bn: [
      'আমাদের ৫০,০০০ টাকা আর ৬ মাসের পরিশ্রম তো এখানে আটকে আছে! আর মাত্র ১২,০০০ টাকা ঢাললেই প্রজেক্টটা ঘুরে দাঁড়াবে!',
      'জানি বিক্রি কম, কিন্তু এখন হাল ছাড়লে আগের ৬২,০০০ টাকা পুরোটাই জলে যাবে! আরেকবার চেষ্টা করি?',
      'সবাই বলছে বাজার বদলে গেছে, তবুও এতদূর এসে ফিরে যাব? আর মাত্র একটা মাসের খরচ দিন...',
      'শেষ চেষ্টা... যদিও ক্রেতা একদমই মিলছে না।',
    ],
    en: [
      'We already sank $50,000 and 6 months into this! Just $12,000 more will turn it around—don’t quit now!',
      'Sales are slow, I know, but if we stop now all $62,000 is wasted! One more month?',
      'Everyone says the market shifted, yet how can we walk away after coming this far?',
      'One final push... even though buyers have vanished.',
    ],
  };

  const handlePourMore = () => {
    soundEngine.playBetrayal();
    const nextAdded = addedThisSession + 12000;
    const nextSunk = sunkMoney + 12000;
    setAddedThisSession(nextAdded);
    setSunkMoney(nextSunk);

    if (month >= 4) {
      setFinished('exhausted');
      onComplete(-nextAdded, -2, 28, {
        id: `sunk-${Date.now()}`,
        category: 'psychology',
        title: { bn: 'ডুবন্ত বিনিয়োগ (Sunk Cost)', en: 'Sunk Cost Fallacy' },
        choice: {
          bn: `শেষ পর্যন্ত ${formatMoney(nextAdded, 'bn')} বাড়তি লোকসান`,
          en: `Kept pouring ${formatMoney(nextAdded, 'en')} into failing project`,
        },
        capitalDelta: -nextAdded,
        reputationDelta: -2,
        insight: {
          bn: 'অতীতের ব্যয় করা টাকা বাঁচাতে গিয়ে ভবিষ্যতের আরও মূলধন নষ্ট হয়েছে।',
          en: 'Chasing past unrecoverable costs burned even more future capital.',
        },
      });
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleCutLosses = () => {
    soundEngine.playTrustHarmony();
    const pivotGain = 9000 - addedThisSession;
    const score = month === 1 ? 96 : month === 2 ? 82 : 64;
    setFinished('pivoted');
    onComplete(pivotGain, 5, score, {
      id: `sunk-${Date.now()}`,
      category: 'psychology',
      title: { bn: 'ডুবন্ত বিনিয়োগ (Sunk Cost)', en: 'Sunk Cost Fallacy' },
      choice: {
        bn: `${month} নম্বর মাসেই প্রজেক্ট বন্ধ করে নতুন শুরু`,
        en: `Cut losses in Month ${month} & pivoted cleanly`,
      },
      capitalDelta: pivotGain,
      reputationDelta: 5,
      insight: {
        bn: 'অতীতের ডুবন্ত খরচের মায়া ত্যাগ করে ভবিষ্যতের সুযোগ বেছে নিয়েছেন।',
        en: 'You ignored irrecoverable sunk costs and evaluated future value objectively.',
      },
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter
          characterId="nadia"
          bodyLanguage={bodyLang}
          lang={lang}
          dialogue={
            finished === 'pivoted'
              ? lang === 'bn'
                ? 'কঠিন হলেও এটাই ছিল সঠিক সিদ্ধান্ত। পুরোনো ক্ষতির বোঝা নামিয়ে আমরা নতুন কাজ শুরু করতে পারছি!'
                : 'Painful as it was, letting go saved us. Now we can build something that actually works!'
              : finished === 'exhausted'
              ? lang === 'bn'
                ? 'আমরা আরও ৪৮,০০০ টাকা ঢাললাম, তবু প্রজেক্টটা বাঁচল না...'
                : 'We poured $48,000 more in, and it still collapsed...'
              : dialogues[lang][month - 1]
          }
        />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'bn' ? 'দৃশ্য ০২ · প্রজেক্ট নীলপদ্ম' : 'Scene 02 · Project Neelpadma'}
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              {lang === 'bn' ? 'ডুবন্ত বিনিয়োগের মায়া বনাম নতুন শুরু' : 'Chasing Sunk Costs vs. Clean Pivot'}
            </h3>
          </div>
          <div className="flex gap-6">
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'আগে ডুবে যাওয়া খরচ' : 'Sunk Cost'}</p>
              <p className="text-lg font-bold font-mono-num text-red-700">{formatMoney(sunkMoney, lang)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'সাফল্যের সম্ভাবনা' : 'Survival Odds'}</p>
              <p className="text-lg font-bold font-mono-num text-slate-900">{currentViability}%</p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold text-slate-600">
            <span>
              {lang === 'bn'
                ? `বাজারে প্রজেক্টের টিকে থাকার বাস্তব সম্ভাবনা (মাস ${month}/৪)`
                : `Real market viability (Month ${month}/4)`}
            </span>
            <span className="font-mono-num">{currentViability}%</span>
          </div>
          <div className="w-full h-3.5 bg-slate-100 border border-slate-900 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                currentViability > 30 ? 'bg-amber-400' : 'bg-red-600'
              }`}
              style={{ width: `${currentViability}%` }}
            />
          </div>
        </div>

        {!finished ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button
              onClick={handlePourMore}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-red-50 rounded-xl hover:bg-red-100 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-red-800">
                <TrendingDown className="w-4 h-4" />
                <span>{lang === 'bn' ? 'আরও ৳১২,০০০ ঢালুন' : 'Pour Another $12,000'}</span>
              </div>
              <p className="text-xs text-slate-600 mt-2">
                {lang === 'bn'
                  ? '“আগের ৫০,০০০ টাকা তো এমনিতেই পড়ে আছে—আরেক মাস চালিয়ে দেখি।”'
                  : '“We already spent $50k—let’s try one more month to save it.”'}
              </p>
            </button>

            <button
              onClick={handleCutLosses}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <TrendingUp className="w-4 h-4" />
                <span>{lang === 'bn' ? 'ক্ষতি মেনে বন্ধ করুন (+৳৯,০০০)' : 'Cut Losses & Pivot (+$9,000)'}</span>
              </div>
              <p className="text-xs text-slate-600 mt-2">
                {lang === 'bn'
                  ? '“যা গেছে তা আর ফিরবে না; বাকি পুঁজি নিয়ে নতুন কাজে নামি।”'
                  : '“Past losses are gone; invest remaining capital in a winning pivot.”'}
              </p>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? finished === 'pivoted'
                  ? `দারুণ সিদ্ধান্ত! মাস ${month}-এ থেমে যাওয়ায় অকারণ ক্ষতি বেঁচেছে। অতীতের খরচ কখনোই ভবিষ্যতের সিদ্ধান্তের ভিত্তি হওয়া উচিত নয়।`
                  : 'Sunk Cost Fallacy-এর ফাঁদে পড়ে আমরা প্রায়ই লোকসানের প্রজেক্ট টেনে নিয়ে যাই!'
                : finished === 'pivoted'
                ? `Smart call! Stopping at Month ${month} preserved capital for a profitable pivot.`
                : 'Throwing good money after bad is the core trap of the Sunk Cost Fallacy.'}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পরবর্তী দৃশ্য: বিশ্বাসের ফাঁদ' : 'Next: Confirmation Bias'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onReplay}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'bn' ? 'আবার খেলুন' : 'Replay'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. CONFIRMATION BIAS SCENE                                                 */
/* -------------------------------------------------------------------------- */
interface ClueCard {
  id: string;
  title: { bn: string; en: string };
  supports: 'honest' | 'risky';
  finding: { bn: string; en: string };
  karimReaction: BodyLanguageState;
}

const CLUE_CARDS: ClueCard[] = [
  {
    id: 'c1',
    title: { bn: 'বড় গ্রাহকের প্রশংসাপত্র', en: 'Major Client Testimonial' },
    supports: 'honest',
    finding: {
      bn: 'গত বছর ২টি বড় কারখানায় সময়মতো পণ্য পৌঁছে দিয়েছিলেন।',
      en: 'Delivered on time to 2 large factories last year.',
    },
    karimReaction: 'warm_smile',
  },
  {
    id: 'c2',
    title: { bn: 'গুদামের বকেয়া হিসাব খাতা', en: 'Warehouse Unpaid Ledger' },
    supports: 'risky',
    finding: {
      bn: 'গত ৩ মাসে দুজন সরবরাহকারীর পাওনা পরিশোধে ৪৫ দিন দেরি করেছেন।',
      en: 'Delayed two supplier payments by 45 days in the last quarter.',
    },
    karimReaction: 'avert_eyes',
  },
  {
    id: 'c3',
    title: { bn: 'শো-রুমের ঝকঝকে পরিবেশ', en: 'Polished Office Appearance' },
    supports: 'honest',
    finding: {
      bn: 'অফিস খুব পরিপাটি এবং কর্মীরা অত্যন্ত ভদ্র ব্যবহার করেন।',
      en: 'Spotless showroom and exceptionally courteous staff.',
    },
    karimReaction: 'confident',
  },
  {
    id: 'c4',
    title: { bn: 'মান যাচাইয়ের কাঁচা নমুনা', en: 'Raw Sample Quality Lab' },
    supports: 'risky',
    finding: {
      bn: 'নমুনার কাপড়ের ঘনত্ব চুক্তির শর্তের চেয়ে ১২% কম পাওয়া গেছে।',
      en: 'Sample fabric density measured 12% below contract spec.',
    },
    karimReaction: 'scratch_head',
  },
  {
    id: 'c5',
    title: { bn: 'পুরোনো বন্ধুর সুপারিশ', en: 'Friend’s Personal Reference' },
    supports: 'honest',
    finding: {
      bn: 'আপনার পরিচিত একজন বললেন, “করিম ভাই মানুষ হিসেবে চমৎকার।”',
      en: 'A mutual acquaintance vouches: “Karim is a great guy.”',
    },
    karimReaction: 'warm_smile',
  },
  {
    id: 'c6',
    title: { bn: 'ব্যাংক গ্যারান্টি নথি', en: 'Contract Penalty Clause' },
    supports: 'risky',
    finding: {
      bn: 'চুক্তিতে কোনো জরিমানার ধারা রাখতে তিনি রাজি হননি।',
      en: 'Refused to include any late-delivery penalty clause.',
    },
    karimReaction: 'rub_hands',
  },
];

const ConfirmationBiasScene: React.FC<{
  lang: Language;
  onComplete: (delta: number, rep: number, score: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, onComplete, onReplay, onNext }) => {
  const [hunch, setHunch] = useState<'honest' | 'risky' | null>(null);
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [karimReaction, setKarimReaction] = useState<BodyLanguageState>('calm');
  const [finalAction, setFinalAction] = useState<'sign' | 'reject' | null>(null);

  const openClue = (clue: ClueCard) => {
    if (openedIds.includes(clue.id) || openedIds.length >= 3) return;
    soundEngine.playClick();
    if (clue.supports === 'risky') soundEngine.playWhisperAlert();
    setOpenedIds((prev) => [...prev, clue.id]);
    setKarimReaction(clue.karimReaction);
  };

  const handleFinal = (action: 'sign' | 'reject') => {
    setFinalAction(action);
    const openedCards = CLUE_CARDS.filter((c) => openedIds.includes(c.id));
    const opposingChecked = openedCards.filter((c) => c.supports !== hunch).length;
    const sawRisky = openedCards.some((c) => c.supports === 'risky');

    const capitalDelta = action === 'reject' ? 5000 : -8000;
    const repDelta = action === 'reject' ? 4 : -2;
    if (capitalDelta > 0) soundEngine.playTrustHarmony();
    else soundEngine.playBetrayal();

    const biasScore = Math.min(98, 35 + opposingChecked * 22 + (action === 'reject' ? 18 : 0));

    onComplete(capitalDelta, repDelta, biasScore, {
      id: `bias-${Date.now()}`,
      category: 'psychology',
      title: { bn: 'নিজের বিশ্বাস প্রমাণ (Confirmation Bias)', en: 'Confirmation Bias' },
      choice:
        opposingChecked > 0
          ? {
              bn: `বিরোধী তথ্য যাচাই (${opposingChecked}টি) ও ${action === 'reject' ? 'ঝুঁকি এড়ানো' : 'চুক্তি'}`,
              en: `Checked ${opposingChecked} opposing clue(s) & ${action === 'reject' ? 'declined' : 'signed'}`,
            }
          : { bn: 'শুধু নিজের ধারণার পক্ষে তথ্য খোঁজা', en: 'Only inspected confirming evidence' },
      capitalDelta,
      reputationDelta: repDelta,
      insight: sawRisky
        ? {
            bn: 'সন্দেহজনক ফাইল দেখামাত্র করিম ভাইয়ের চোখ সরিয়ে নেওয়া ও মাথা চুলকানো সত্য প্রকাশ করেছে।',
            en: 'Karim averting his eyes on audit clues exposed the hidden risk.',
          }
        : {
            bn: 'কেবল ইতিবাচক প্রমাণ দেখার কারণে আসল ঝুঁকি আড়ালে রয়ে গিয়েছিল।',
            en: 'Focusing only on confirming praise hid serious quality & payment red flags.',
          },
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter
          characterId="karim"
          lang={lang}
          bodyLanguage={
            finalAction === 'reject'
              ? 'shocked'
              : finalAction === 'sign'
              ? 'rub_hands'
              : karimReaction
          }
          dialogue={
            lang === 'bn'
              ? finalAction === 'reject'
                ? 'আপনি এত ভেতরের কাগজপত্র কীভাবে খুঁজে বের করলেন? ঠিক আছে, শর্ত বদলাতে হবে...'
                : finalAction === 'sign'
                ? 'দারুণ! আপনার বিশ্বাস রাখার জন্য ধন্যবাদ, অগ্রিম চেকটা আজই নিয়ে নিচ্ছি।'
                : 'আমার সম্পর্কে আপনার যা ইচ্ছা যাচাই করে দেখুন, আমরা দীর্ঘদিনের ব্যবসায়ী।'
              : finalAction === 'reject'
              ? 'How did you dig up those internal files? Wait—we can renegotiate!'
              : finalAction === 'sign'
              ? 'Wonderful! Thank you for trusting me—I will take the advance check now.'
              : 'Feel free to inspect whatever you like, we have been in business for years.'
          }
        />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-6">
        <div className="border-b-2 border-slate-200 pb-4">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'দৃশ্য ০৩ · ফাইল যাচাই ডেস্ক' : 'Scene 03 · Investigation Desk'}
          </p>
          <h3 className="text-xl font-bold text-slate-900">
            {lang === 'bn' ? 'নিজের অনুমান যাচাই বনাম সত্য অন্বেষণ' : 'Confirming a Hunch vs. Seeking Disconfirming Truth'}
          </h3>
        </div>

        {!hunch ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'প্রাথমিক অনুমান বেছে নিন, তারপর ৬টি গোপন নথির যেকোনো ৩টি পরীক্ষা করতে পারবেন।'
                : 'Pick your gut hunch first, then inspect any 3 out of 6 sealed dossier files.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setHunch('honest');
                }}
                className="p-4 text-left bg-white border-2 border-slate-900 border-b-4 rounded-xl hover:bg-slate-50 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <div className="font-bold text-slate-900">
                  {lang === 'bn' ? 'আমার ধারণা: করিম ভাই বিশ্বস্ত' : 'Hunch: Karim is Trustworthy'}
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {lang === 'bn' ? 'দেখতে ভদ্র, বড় গ্রাহকদের সাথেও কাজ করেছেন।' : 'Polite demeanor, works with big clients.'}
                </p>
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setHunch('risky');
                }}
                className="p-4 text-left bg-white border-2 border-slate-900 border-b-4 rounded-xl hover:bg-slate-50 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <div className="font-bold text-slate-900">
                  {lang === 'bn' ? 'আমার ধারণা: কোথাও গলদ আছে' : 'Hunch: Something Feels Off'}
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {lang === 'bn' ? 'তাড়াহুড়ো করে অগ্রিম টাকা চাইছেন, নথি দেখা দরকার।' : 'Rushing for advance payment; needs audit.'}
                </p>
              </button>
            </div>
          </div>
        ) : !finalAction ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                {lang === 'bn' ? 'প্রাথমিক অনুমান:' : 'Initial Hunch:'}{' '}
                <strong className="text-slate-900">
                  {hunch === 'honest' ? (lang === 'bn' ? 'বিশ্বস্ত' : 'Trustworthy') : lang === 'bn' ? 'সন্দেহজনক' : 'Risky'}
                </strong>
              </span>
              <span className="font-mono-num font-bold text-slate-900">
                {lang === 'bn' ? `দেখা হয়েছে ${openedIds.length}/৩টি` : `Inspected ${openedIds.length}/3`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CLUE_CARDS.map((clue) => {
                const isOpen = openedIds.includes(clue.id);
                const disabled = !isOpen && openedIds.length >= 3;
                return (
                  <button
                    key={clue.id}
                    disabled={disabled}
                    onClick={() => openClue(clue)}
                    className={`p-3.5 text-left rounded-xl border-2 transition-all ${
                      isOpen
                        ? clue.supports === 'risky'
                          ? 'bg-amber-50 border-slate-900'
                          : 'bg-emerald-50 border-slate-900'
                        : disabled
                        ? 'bg-slate-50 border-slate-200 opacity-50 cursor-not-allowed'
                        : 'bg-white border-slate-900 border-b-4 hover:bg-slate-50 active:translate-y-0.5 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{clue.title[lang]}</span>
                      <Eye className="w-4 h-4 text-slate-600 shrink-0" />
                    </div>
                    {isOpen ? (
                      <p className="text-xs text-slate-700 mt-2 leading-relaxed">{clue.finding[lang]}</p>
                    ) : (
                      <p className="text-xs text-slate-500 mt-1">
                        {clue.supports === 'honest'
                          ? lang === 'bn'
                            ? 'সুনাম ফাইল · ক্লিক করুন'
                            : 'Reputation File · Click'
                          : lang === 'bn'
                          ? 'অডিট ও মান ফাইল · ক্লিক করুন'
                          : 'Audit & Quality File · Click'}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {openedIds.length === 3 && (
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  onClick={() => handleFinal('sign')}
                  className="flex-1 py-2.5 px-4 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
                >
                  {lang === 'bn' ? 'চুক্তিতে স্বাক্ষর করুন' : 'Sign the Contract'}
                </button>
                <button
                  onClick={() => handleFinal('reject')}
                  className="flex-1 py-2.5 px-4 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
                >
                  {lang === 'bn' ? 'অসঙ্গতির কারণে চুক্তি স্থগিত করুন' : 'Hold Off & Reject'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? finalAction === 'reject'
                  ? 'দারুণ! আপনি বিপরীত তথ্য যাচাই করে এবং করিম ভাইয়ের বডি ল্যাঙ্গুয়েজ পড়ে ৳৮,০০০ ক্ষতি এড়িয়েছেন।'
                  : 'নিজের পছন্দের প্রমাণ খুঁজতে গিয়ে গোপন বকেয়া ও নিম্নমানের ঝুঁকি চোখ এড়িয়ে গেছে।'
                : finalAction === 'reject'
                ? 'Well played! Actively checking disconfirming files and reading Karim’s eye aversion saved $8,000.'
                : 'Seeking only confirming proof blinded you to the hidden red flags.'}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পরবর্তী দৃশ্য: ভিড়ের চাপ' : 'Next: Herd Mentality'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onReplay}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'bn' ? 'আবার খেলুন' : 'Replay'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. SOCIAL PROOF & HERD MENTALITY SCENE                                     */
/* -------------------------------------------------------------------------- */
const CROWD_EVENTS = {
  bn: [
    'রফিক ট্রেডার্স মাত্র ৳২০,০০০ বিনিয়োগ করল: “সুযোগ হাতছাড়া করবেন না!”',
    'সুমনা এন্টারপ্রাইজ যোগ দিল: “পাশের সবাই ঢুকছে, দেরি করলে লস!”',
    'বাজারের ৬৫% মানুষ এখন গোল্ডেন সিন্ডিকেটে টাকা রাখছে!',
    'তারেক ও জামাল আরও ৳৫০,০০০ জমা দিল: “ভিড় দেখেই বোঝা যায় এটা খাঁটি!”',
  ],
  en: [
    'Rafiq Traders just put $20,000 in: “Don’t miss this wave!”',
    'Sumona Enterprise joined: “Everyone is piling in, hurry!”',
    '65% of local merchants are now rushing into Golden Syndicate!',
    'Tarek & Jamal added $50,000: “If everyone trusts it, it must be real!”',
  ],
};

const SocialProofScene: React.FC<{
  lang: Language;
  onComplete: (delta: number, rep: number, score: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, onComplete, onReplay, onNext }) => {
  const [crowdRatio, setCrowdRatio] = useState<number>(25);
  const [audited, setAudited] = useState<boolean>(false);
  const [decision, setDecision] = useState<'join' | 'resist' | null>(null);
  const [tick, setTick] = useState<number>(0);

  useEffect(() => {
    if (decision) return;
    const timer = window.setInterval(() => {
      setTick((t) => t + 1);
      setCrowdRatio((r) => Math.min(88, r + 9));
    }, 2200);
    return () => window.clearInterval(timer);
  }, [decision]);

  const handleAudit = () => {
    soundEngine.playWhisperAlert();
    setAudited(true);
  };

  const handleChoose = (choice: 'join' | 'resist') => {
    setDecision(choice);
    const delta = choice === 'resist' ? 6000 : -9500;
    const rep = choice === 'resist' ? 6 : -3;
    const score = choice === 'resist' ? (audited ? 96 : 84) : 25;

    if (delta > 0) soundEngine.playTrustHarmony();
    else soundEngine.playBetrayal();

    onComplete(delta, rep, score, {
      id: `herd-${Date.now()}`,
      category: 'psychology',
      title: { bn: 'ভিড়ের চাপ (Herd Mentality)', en: 'Social Proof & Herd Mentality' },
      choice:
        choice === 'resist'
          ? { bn: 'ভিড় উপেক্ষা করে আসল তথ্য যাচাই', en: 'Resisted crowd hype & verified fundamentals' }
          : { bn: 'বাজারের হুজুগে গা ভাসানো', en: 'Followed the panicked herd' },
      capitalDelta: delta,
      reputationDelta: rep,
      insight:
        choice === 'resist'
          ? {
              bn: 'সবাই একই দিকে ছুটছে মানেই পথটি সঠিক নয়—তথ্য যাচাই আপনার মূলধন বাঁচিয়েছে।',
              en: 'Popularity is not proof—checking fundamentals protected your capital.',
            }
          : {
              bn: 'ভিড়ের চাপে পড়ে কোনো অডিট ছাড়াই ঝুঁকিপূর্ণ স্কিমে টাকা চলে গেছে।',
              en: 'Social proof pressure pushed you into a collapsing bubble.',
            },
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter
          characterId="rahman"
          lang={lang}
          bodyLanguage={
            decision === 'resist'
              ? 'confident'
              : decision === 'join'
              ? 'furrow_brow'
              : audited
              ? 'furrow_brow'
              : 'calm'
          }
          dialogue={
            lang === 'bn'
              ? decision === 'resist'
                ? 'অভিনন্দন! ৩ সপ্তাহ পর ওই স্কিমটি উধাও হয়ে গেছে, কিন্তু আপনার পুঁজি ও সুনাম অক্ষত আছে।'
                : decision === 'join'
                ? 'হুজুগে পড়ে সবাই যখন ছোটে, তখনই সবচেয়ে বড় বুদবুদ তৈরি হয়। স্কিমটি ধসে পড়েছে!'
                : audited
                ? 'অডিটে স্পষ্ট দেখা যাচ্ছে—এখানে কোনো বাস্তব পণ্য নেই, শুধু নতুন লোকের টাকায় পুরোনোদের লাভ দেওয়া হচ্ছে!'
                : 'চারপাশের ভিড় বাড়ছে, কিন্তু সংখ্যার পেছনের আসল হিসাবটা কি একবার যাচাই করেছেন?'
              : decision === 'resist'
              ? 'Well done! Three weeks later the scheme vanished—your capital and reputation are intact.'
              : decision === 'join'
              ? 'When everyone runs in blindly, that is when bubbles burst. The scheme collapsed!'
              : audited
              ? 'The audit is clear: there is zero underlying product—just new deposits paying older investors!'
              : 'The crowd is growing louder, but have you verified the math behind the hype?'
          }
        />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-6">
        <div className="flex items-center justify-between border-b-2 border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'bn' ? 'দৃশ্য ০৪ · লাইভ বাজার চাপ' : 'Scene 04 · Live Market Surge'}
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              {lang === 'bn' ? '“সবাই করছে” — হুজুগ নাকি সুযোগ?' : '“Everyone Is Doing It” — Hype or Opportunity?'}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">{lang === 'bn' ? 'হুজুগে অংশগ্রহণ' : 'Crowd Momentum'}</p>
            <p className="text-lg font-bold font-mono-num text-amber-700">{crowdRatio}%</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="w-full h-3.5 bg-slate-100 border border-slate-900 rounded-full overflow-hidden">
            <div className="h-full bg-amber-400 transition-all duration-500" style={{ width: `${crowdRatio}%` }} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
            {CROWD_EVENTS[lang].slice(0, Math.min(4, tick + 1)).map((ev, idx) => (
              <div key={idx} className="p-2.5 bg-[#FAFAFA] border-2 border-slate-200 rounded-xl text-xs text-slate-700">
                {ev}
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-2 border-slate-900 rounded-xl bg-[#FAFAFA] space-y-2">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-bold text-slate-900">
              {lang === 'bn' ? 'ব্যাকগ্রাউন্ড অডিট রিপোর্ট' : 'Fundamental Audit Check'}
            </span>
            {!audited && !decision && (
              <button
                onClick={handleAudit}
                className="px-3 py-1.5 text-xs font-bold bg-[#FBBF24] border-2 border-slate-900 border-b-4 rounded-lg hover:bg-amber-300 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                {lang === 'bn' ? 'মূল তথ্য যাচাই করুন' : 'Run Audit Check'}
              </button>
            )}
          </div>
          {audited ? (
            <p className="text-xs text-red-700 leading-relaxed font-semibold">
              {lang === 'bn'
                ? 'সতর্কতা: কোম্পানির কোনো বৈধ বিক্রয় খাত নেই। মাসিক ৩০% লভ্যাংশের প্রতিশ্রুতি সম্পূর্ণ পঞ্জি কাঠামোর ওপর দাঁড়িয়ে আছে!'
                : 'Warning: Zero real revenue stream. The promised 30% monthly return relies purely on new recruits!'}
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              {lang === 'bn'
                ? 'ভিড়ের কথা বিশ্বাস করবেন, নাকি সিদ্ধান্ত নেওয়ার আগে হিসাবপত্র যাচাই করবেন?'
                : 'Will you trust the roaring crowd, or inspect the fundamentals first?'}
            </p>
          )}
        </div>

        {!decision ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => handleChoose('join')}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-amber-50 rounded-xl hover:bg-amber-100 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="font-bold text-slate-900">
                {lang === 'bn' ? 'ভিড়ের সাথে যোগ দিন (৳১০,০০০)' : 'Join the Crowd ($10,000)'}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {lang === 'bn' ? '“এত মানুষ যখন ঢুকছে, নিশ্চয়ই লাভ আছে।”' : '“So many people can’t be wrong.”'}
              </p>
            </button>
            <button
              onClick={() => handleChoose('resist')}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="font-bold text-slate-900">
                {lang === 'bn' ? 'ভিড় এড়িয়ে নিরাপদ বন্ডে রাখুন (+৳৬,০০০)' : 'Stay Independent (+$6,000)'}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {lang === 'bn' ? '“হুজুগের চেয়ে বাস্তব হিসাব ও স্থিতিশীলতা বড়।”' : '“Data and durability beat market mania.”'}
              </p>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'অনিশ্চিত পরিস্থিতিতে মানুষ অন্যের আচরণ নকল করে। কিন্তু ভিড় সবসময় সত্যের মাপকাঠি নয়।'
                : 'In uncertainty, humans copy the herd—yet popularity never fixes broken fundamentals.'}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পরবর্তী দৃশ্য: প্রথম সংখ্যার ফাঁদ' : 'Next: Anchoring & Framing'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onReplay}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'bn' ? 'আবার খেলুন' : 'Replay'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. ANCHORING & FRAMING SCENE                                               */
/* -------------------------------------------------------------------------- */
const AnchoringScene: React.FC<{
  lang: Language;
  onComplete: (delta: number, rep: number, score: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, onComplete, onReplay, onNext }) => {
  const [offer, setOffer] = useState<number>(85000);
  const [phase, setPhase] = useState<'negotiate' | 'framing' | 'done'>('negotiate');
  const [agreedPrice, setAgreedPrice] = useState<number | null>(null);
  const [frameChoice, setFrameChoice] = useState<'A' | 'B' | null>(null);

  const rashedBody: BodyLanguageState =
    phase === 'done'
      ? 'confident'
      : offer >= 72000
      ? 'warm_smile'
      : offer >= 54000
      ? 'calm'
      : offer >= 43000
      ? 'scratch_head'
      : offer >= 38000
      ? 'fidget_fingers'
      : 'shocked';

  const rashedLine =
    lang === 'bn'
      ? phase === 'negotiate'
        ? offer >= 72000
          ? 'বাহ! ১,২০,০০০ টাকার প্যাকেজ আপনি দারুণ বুঝেছেন, এই দামে আমি এখনই সই করতে রাজি!'
          : offer >= 54000
          ? 'হুম, আমার জন্য একটু কম হয়ে যাচ্ছে, তবুও আলোচনা করা যায়...'
          : offer >= 43000
          ? 'উফ, আপনি তো একদম আসল খরচের কাছাকাছি চলে এলেন! আমার মার্জিন আর থাকছে না...'
          : 'অসম্ভব! এত কমে দিলে তো আমার মূলধনই উঠবে না!'
        : phase === 'framing'
        ? 'চুক্তির শর্ত দুটো দেখুন—কোন প্যাকেজটা আপনার কাছে নিরাপদ মনে হচ্ছে?'
        : 'আপনি প্রথম সংখ্যার চাপে না পড়ে বডি ল্যাঙ্গুয়েজ পড়ে দরকষাকষি করেছেন!'
      : phase === 'negotiate'
      ? offer >= 72000
        ? 'Wonderful! You really value a $120k package—I’ll sign at that price right away!'
        : offer >= 54000
        ? 'Hmm, a bit tight on my end, though we can still talk...'
        : offer >= 43000
        ? 'Whoa, you are right near my actual cost floor! Barely any margin left...'
        : 'Impossible! At that price I lose money on the deal!'
      : phase === 'framing'
      ? 'Look at these two protection clauses—which one feels safer to you?'
      : 'You read my micro-expressions instead of falling for the high opening anchor!';

  const lockOffer = () => {
    soundEngine.playClick();
    if (offer < 40000) {
      soundEngine.playBetrayal();
      setAgreedPrice(58000);
    } else {
      soundEngine.playCoinGain();
      setAgreedPrice(offer);
    }
    setPhase('framing');
  };

  const finishFraming = (choice: 'A' | 'B') => {
    setFrameChoice(choice);
    const price = agreedPrice ?? 60000;
    const saved = Math.max(-5000, 65000 - price);
    const anchorResist =
      price >= 41000 && price <= 50000 ? 95 : price <= 60000 ? 78 : price <= 75000 ? 55 : 30;

    if (saved > 0) soundEngine.playTrustHarmony();
    else soundEngine.playWhisperAlert();

    onComplete(saved, 3, anchorResist, {
      id: `anchor-${Date.now()}`,
      category: 'psychology',
      title: { bn: 'প্রথম সংখ্যার ফাঁদ (Anchoring)', en: 'Anchoring & Framing' },
      choice: {
        bn: `৳১,২০,০০০ অ্যাঙ্করের বিপরীতে ${formatMoney(price, 'bn')} দামে সমঝোতা`,
        en: `Settled at ${formatMoney(price, 'en')} against $120k anchor`,
      },
      capitalDelta: saved,
      reputationDelta: 3,
      insight:
        price <= 52000
          ? {
              bn: 'রাশেদের বডি ল্যাঙ্গুয়েজ পড়ে আসল সীমা ধরে ফেলেছেন।',
              en: 'Reading Rashed’s head-scratch & fidgeting uncovered his true floor.',
            }
          : {
              bn: 'উচ্চ অ্যাঙ্করের কারণে প্রকৃত মূল্যের চেয়ে বেশি দামে চুক্তি হয়েছে।',
              en: 'The high initial anchor pulled your counter-offer upward.',
            },
    });
    setPhase('done');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter characterId="rashed" lang={lang} bodyLanguage={rashedBody} dialogue={rashedLine} />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-6">
        <div className="border-b-2 border-slate-200 pb-4">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'bn' ? 'দৃশ্য ০৫ · দরকষাকষির টেবিল' : 'Scene 05 · Negotiation Table'}
          </p>
          <h3 className="text-xl font-bold text-slate-900">
            {lang === 'bn' ? 'উচ্চ অ্যাঙ্কর ভেদ করে আসল দাম খুঁজে বের করুন' : 'Break Past the Anchor & Read His Walk-Away Floor'}
          </h3>
        </div>

        {phase === 'negotiate' && (
          <div className="space-y-5">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'রাশেদ চৌধুরী প্রথমেই বললেন: “আমাদের আসল প্যাকেজ মূল্য ৳১,২০,০০০ — কিন্তু আপনার জন্য বিশেষ ছাড়ে ৳৮৫,০০০!” স্লাইডার সরিয়ে তাঁর মুখ ও হাতের ভঙ্গি দেখুন।'
                : 'Rashed opens with a steep anchor: “Retail value is $120,000 — special for you at $85,000!” Drag the slider and watch his face and hands react live.'}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-700">
                  {lang === 'bn' ? 'আপনার পাল্টা প্রস্তাব' : 'Your Counter-Offer'}
                </span>
                <span className="text-2xl font-bold font-mono-num text-slate-900">
                  {formatMoney(offer, lang)}
                </span>
              </div>
              <input
                type="range"
                min={32000}
                max={115000}
                step={1000}
                value={offer}
                onChange={(e) => setOffer(Number(e.target.value))}
                className="w-full game-slider"
              />
            </div>

            <button
              onClick={lockOffer}
              className="w-full py-3 px-4 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
            >
              {lang === 'bn'
                ? `${formatMoney(offer, lang)} মূল্যে প্রস্তাব চূড়ান্ত করুন`
                : `Lock Counter-Offer at ${formatMoney(offer, lang)}`}
            </button>
          </div>
        )}

        {phase === 'framing' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? `চুক্তির মান (${formatMoney(agreedPrice ?? 0, lang)}) চূড়ান্ত! এবার দুটি গ্যারান্টি ফ্রেম দেখুন—কোনটি বেশি নিরাপদ লাগে?`
                : `Price locked at ${formatMoney(agreedPrice ?? 0, lang)}! Now compare these two clause frames—which feels safer?`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => finishFraming('A')}
                className="p-4 text-left bg-emerald-50/70 border-2 border-slate-900 border-b-4 rounded-xl hover:bg-emerald-100 active:translate-y-0.5 cursor-pointer"
              >
                <div className="font-bold text-emerald-800">
                  {lang === 'bn' ? 'প্ল্যান ক: ৯০% সফল সরবরাহের নিশ্চয়তা' : 'Plan A: 90% On-Time Success Rate'}
                </div>
              </button>
              <button
                onClick={() => finishFraming('B')}
                className="p-4 text-left bg-amber-50/70 border-2 border-slate-900 border-b-4 rounded-xl hover:bg-amber-100 active:translate-y-0.5 cursor-pointer"
              >
                <div className="font-bold text-amber-800">
                  {lang === 'bn' ? 'প্ল্যান খ: মাত্র ১০% বিলম্বের ঝুঁকি' : 'Plan B: Only 10% Delay Risk'}
                </div>
              </button>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl space-y-2 text-sm text-slate-700 leading-relaxed">
              <p>
                {lang === 'bn'
                  ? `রাশেদের আসল সীমা ছিল ৳৪২,০০০। আপনি ${formatMoney(agreedPrice ?? 0, lang)}-এ সমঝোতা করেছেন। আর “৯০% সফলতা” ও “১০% ঝুঁকি”—দুটোই গাণিতিকভাবে ১০০% এক (আপনি প্ল্যান ${frameChoice === 'A' ? 'ক' : 'খ'} নিয়েছেন)!`
                  : `Rashed’s true floor was $42,000; you settled at ${formatMoney(agreedPrice ?? 0, lang)}. And “90% success” vs. “10% risk” are mathematically identical (you chose Plan ${frameChoice})!`}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পরবর্তী: বিশ্বাস মেশিন (Prisoner’s Dilemma)' : 'Next: The Trust Machine'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onReplay}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'bn' ? 'আবার খেলুন' : 'Replay'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. EVOLUTION OF TRUST COIN MACHINE (COPYCAT, SIMPLE, CHEATER, GRUDGER, DETECTIVE) */
/* -------------------------------------------------------------------------- */
type Move = 'C' | 'D';

interface OpponentConfig {
  id: 'ayan' | 'mira' | 'sabbir' | 'raihan' | 'tania';
  strategyDesc: { bn: string; en: string };
  openingCue: BodyLanguageState;
}

const OPPONENTS: OpponentConfig[] = [
  {
    id: 'ayan',
    strategyDesc: { bn: 'কপি-ক্যাট (Copycat) — আপনার শেষ চাল নকল করে', en: 'Copycat — Mirrors your previous move' },
    openingCue: 'calm',
  },
  {
    id: 'mira',
    strategyDesc: { bn: 'সহজ-সরল ও ক্ষমাশীল (Copykitten) — ভুল মাফ করে', en: 'Simple & Forgiving — Forgives a single slip' },
    openingCue: 'warm_smile',
  },
  {
    id: 'sabbir',
    strategyDesc: { bn: 'প্রতারক (Always Cheat) — সুযোগ নিতেই চায়', en: 'Cheater — Always tries to exploit' },
    openingCue: 'rub_hands',
  },
  {
    id: 'raihan',
    strategyDesc: { bn: 'অভিমানী (Grudger) — একবার ঠকলে আর ক্ষমা করে না', en: 'Grudger — Permanent retaliation after 1 betrayal' },
    openingCue: 'guarded',
  },
  {
    id: 'tania',
    strategyDesc: { bn: 'ডিটেকটিভ (Detective) — পরীক্ষা করে; পাল্টা না মারলে শোষণ করে', en: 'Detective — Tests C-D-C-C; exploits meekness' },
    openingCue: 'furrow_brow',
  },
];

interface RoundRecord {
  round: number;
  playerIntended: Move;
  playerActual: Move;
  oppMove: Move;
  miscommunication: boolean;
  playerGain: number;
  oppGain: number;
}

const IteratedTrustScene: React.FC<{
  lang: Language;
  reputation: number;
  onComplete: (
    delta: number,
    rep: number,
    score: number,
    log: DecisionLogItem,
    memoryUpdate: Record<string, 'trusted' | 'betrayed' | 'forgiven' | 'cautious'>
  ) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, reputation, onComplete, onReplay, onNext }) => {
  const [oppIdx, setOppIdx] = useState<number>(0);
  const [history, setHistory] = useState<RoundRecord[]>([]);
  const [playerTotal, setPlayerTotal] = useState<number>(0);
  const [oppTotal, setOppTotal] = useState<number>(0);
  const [raihanGrudge, setRaihanGrudge] = useState<boolean>(false);
  const [isRevealing, setIsRevealing] = useState<boolean>(false);
  const [lastFlash, setLastFlash] = useState<RoundRecord | null>(null);
  const [bodyLang, setBodyLang] = useState<BodyLanguageState>('calm');
  const [matchFinished, setMatchFinished] = useState<boolean>(false);
  const [allComplete, setAllComplete] = useState<boolean>(false);
  const [sessionTotals, setSessionTotals] = useState<{ coopCount: number; totalRounds: number; net: number }>({
    coopCount: 0,
    totalRounds: 0,
    net: 0,
  });

  const currentOpp = OPPONENTS[oppIdx];
  const memoryTag =
    lang === 'bn'
      ? reputation >= 65
        ? 'সুনাম: বিশ্বস্ত অংশীদার'
        : reputation < 48
        ? 'সুনাম: সতর্ক থাকা দরকার'
        : 'সুনাম: নিরপেক্ষ'
      : reputation >= 65
      ? 'Reputation: Trusted'
      : reputation < 48
      ? 'Reputation: Cautious'
      : 'Reputation: Neutral';

  const [dialogue, setDialogue] = useState<{ bn: string; en: string }>({
    bn: 'আমাদের সামনে বিশ্বাসের কয়েন মেশিন! প্রতিটি রাউন্ডে আমরা দুজন গোপনে কয়েন রাখব বা তুলে নেব।',
    en: 'The Trust Machine is ready! Each round we both secretly choose to put a coin in (Cooperate) or hold back (Cheat).',
  });

  const computeOpponentMove = (
    oppId: OpponentConfig['id'],
    prevHistory: RoundRecord[],
    isGrudged: boolean
  ): Move => {
    const r = prevHistory.length;
    if (oppId === 'sabbir') {
      if (r === 0 && reputation >= 75) return 'C';
      return 'D';
    }
    if (oppId === 'ayan') {
      if (r === 0) return reputation < 45 ? 'D' : 'C';
      return prevHistory[r - 1].playerActual;
    }
    if (oppId === 'mira') {
      if (r < 2) return 'C';
      const last1 = prevHistory[r - 1].playerActual;
      const last2 = prevHistory[r - 2].playerActual;
      return last1 === 'D' && last2 === 'D' ? 'D' : 'C';
    }
    if (oppId === 'raihan') {
      return isGrudged ? 'D' : 'C';
    }
    // Tania (Detective): Cooperate, Cheat, Cooperate, Cooperate -> then Copycat if retaliated, else Always Cheat
    const probe: Move[] = ['C', 'D', 'C', 'C'];
    if (r < 4) return probe[r];
    const playerRetaliated = prevHistory.slice(0, 4).some((h) => h.playerActual === 'D');
    return playerRetaliated ? prevHistory[r - 1].playerActual : 'D';
  };

  const playRound = (intended: Move) => {
    if (matchFinished || isRevealing || history.length >= 5) return;
    soundEngine.playClick();
    setIsRevealing(true);

    const roundNum = history.length + 1;
    const miscomm = roundNum === 3 && intended === 'C';
    const actualPlayerMove: Move = miscomm ? 'D' : intended;
    const oppMove = computeOpponentMove(currentOpp.id, history, raihanGrudge);

    // 450ms suspense beat before the Trust Machine opens!
    window.setTimeout(() => {
      let pGain = 0;
      let oGain = 0;
      if (actualPlayerMove === 'C' && oppMove === 'C') {
        pGain = 3000;
        oGain = 3000;
      } else if (actualPlayerMove === 'D' && oppMove === 'C') {
        pGain = 5000;
        oGain = -1000;
      } else if (actualPlayerMove === 'C' && oppMove === 'D') {
        pGain = -1000;
        oGain = 5000;
      }

      if (actualPlayerMove === 'D' && currentOpp.id === 'raihan') {
        setRaihanGrudge(true);
      }

      if (miscomm) {
        soundEngine.playWhisperAlert();
        setBodyLang('shocked');
        setDialogue({
          bn: 'ভুল বোঝাবুঝি! আপনি কয়েন দিতে চেয়েছিলেন, কিন্তু যান্ত্রিক ত্রুটিতে আমার কাছে প্রতারণা হিসেবে পৌঁছেছে!',
          en: 'Miscommunication! You tried to Cooperate, but noise flipped your move into Betrayal!',
        });
      } else if (actualPlayerMove === 'C' && oppMove === 'C') {
        soundEngine.playTrustHarmony();
        setBodyLang('warm_smile');
        setDialogue({
          bn: 'দুজনেই কয়েন দিয়েছি! বিশ্বাসের মেশিন থেকে দুজনেই +৩,০০০ পেলাম!',
          en: 'Both put coins in! Mutual trust earned +3,000 for each of us!',
        });
      } else if (actualPlayerMove === 'C' && oppMove === 'D') {
        soundEngine.playBetrayal();
        setBodyLang('rub_hands');
        setDialogue({
          bn: 'আপনি কয়েন দিলেন, আর আমি পুরো +৫,০০০ তুলে নিলাম!',
          en: 'You put a coin in while I took the +5,000 jackpot!',
        });
      } else if (actualPlayerMove === 'D' && oppMove === 'C') {
        soundEngine.playBetrayal();
        setBodyLang('furrow_brow');
        setDialogue({
          bn: 'আপনি ফাঁকি দিলেন? পরের রাউন্ডে কিন্তু এর হিসাব হবে!',
          en: 'You held back? I will remember that next round!',
        });
      } else {
        soundEngine.playClick();
        setBodyLang('guarded');
        setDialogue({
          bn: 'দুজনেই হাত গুটিয়ে নিয়েছি—মেশিন থেকে কেউই কিছু পেলাম না।',
          en: 'Both held back—neither of us gains a single coin.',
        });
      }

      const rec: RoundRecord = {
        round: roundNum,
        playerIntended: intended,
        playerActual: actualPlayerMove,
        oppMove,
        miscommunication: miscomm,
        playerGain: pGain,
        oppGain: oGain,
      };

      const nextHist = [...history, rec];
      setHistory(nextHist);
      setLastFlash(rec);
      setPlayerTotal((p) => p + pGain);
      setOppTotal((o) => o + oGain);
      setIsRevealing(false);

      setSessionTotals((prev) => ({
        coopCount: prev.coopCount + (intended === 'C' ? 1 : 0),
        totalRounds: prev.totalRounds + 1,
        net: prev.net + pGain,
      }));

      if (nextHist.length >= 5) {
        setMatchFinished(true);
      }
    }, 450);
  };

  const handleNextOpponent = () => {
    soundEngine.playClick();
    if (oppIdx < OPPONENTS.length - 1) {
      const nextOpp = OPPONENTS[oppIdx + 1];
      setOppIdx(oppIdx + 1);
      setHistory([]);
      setLastFlash(null);
      setPlayerTotal(0);
      setOppTotal(0);
      setRaihanGrudge(false);
      setMatchFinished(false);
      setBodyLang(nextOpp.openingCue);
      setDialogue(
        nextOpp.id === 'mira'
          ? {
              bn: 'আশা করি আমরা মিলেমিশে খেলব। ছোটখাটো ভুল হলে আমি মনে রাখি না।',
              en: 'Hope we work well together! I try to forgive a one-off mistake.',
            }
          : nextOpp.id === 'sabbir'
          ? {
              bn: 'ব্যবসায় অত আবেগের জায়গা নেই—কে আগে লাভ তোলে সেটাই আসল!',
              en: 'Business isn’t charity—let’s see who grabs the coins first.',
            }
          : nextOpp.id === 'raihan'
          ? {
              bn: 'আমি সৎ, কিন্তু একবার ধোঁকা দিলে আজীবন আর বিশ্বাস করি না।',
              en: 'I’m fair—until you cross me once. Then it’s over forever.',
            }
          : {
              bn: 'আমি প্রথমে আপনাকে পরীক্ষা করে দেখব—আপনি কি দৃঢ় নাকি দুর্বল?',
              en: 'First I’ll test how you react—are you firm, or easily exploited?',
            }
      );
    } else {
      const coopRate = sessionTotals.totalRounds > 0 ? sessionTotals.coopCount / sessionTotals.totalRounds : 0.5;
      const reciprocityScore = Math.round(45 + coopRate * 50);
      const repDelta = coopRate >= 0.6 ? 8 : coopRate <= 0.3 ? -8 : 2;
      onComplete(
        Math.round(sessionTotals.net * 0.25),
        repDelta,
        reciprocityScore,
        {
          id: `ipd-${Date.now()}`,
          category: 'psychology',
          title: { bn: 'বিশ্বাস, প্রতারণা ও ক্ষমা (Prisoner’s Dilemma)', en: 'The Trust Machine (Prisoner’s Dilemma)' },
          choice: {
            bn: `${Math.round(coopRate * 100)}% সহযোগিতা ও ৫ স্বভাবের পরীক্ষা`,
            en: `${Math.round(coopRate * 100)}% cooperation across 5 personalities`,
          },
          capitalDelta: Math.round(sessionTotals.net * 0.25),
          reputationDelta: repDelta,
          insight:
            coopRate >= 0.6
              ? {
                  bn: 'কৌশলী সহযোগিতা, দৃঢ় সীমানা ও ক্ষমাশীলতা দীর্ঘমেয়াদে সর্বোচ্চ মুনাফা আনে।',
                  en: 'Strategic reciprocity paired with firmness and forgiveness wins over time.',
                }
              : {
                  bn: 'অতিরিক্ত সন্দেহ বা প্রতিশোধে দুপক্ষই শূন্য হাতে ফিরেছে।',
                  en: 'Mutual retaliation trapped both sides in zero-sum losses.',
                },
        },
        {
          ayan: coopRate >= 0.6 ? 'trusted' : 'cautious',
          mira: 'forgiven',
          raihan: raihanGrudge ? 'betrayed' : 'trusted',
        }
      );
      setAllComplete(true);
    }
  };

  const playerBody: BodyLanguageState = isRevealing
    ? 'fidget_fingers'
    : !lastFlash
    ? 'calm'
    : lastFlash.playerActual === 'C' && lastFlash.oppMove === 'C'
    ? 'warm_smile'
    : lastFlash.playerActual === 'D' && lastFlash.oppMove === 'C'
    ? 'rub_hands'
    : lastFlash.playerActual === 'C' && lastFlash.oppMove === 'D'
    ? 'shocked'
    : 'guarded';

  return (
    <div className="space-y-6">
      {/* Header + Direct Opponent Switcher */}
      <div className="bg-white border-2 border-slate-900 rounded-2xl p-4 sm:p-5 shadow-[4px_4px_0px_#0F172A] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'bn'
                ? `দৃশ্য ০৬ · প্রতিপক্ষ ${oppIdx + 1}/${OPPONENTS.length} · ${currentOpp.strategyDesc.bn}`
                : `Scene 06 · Opponent ${oppIdx + 1}/${OPPONENTS.length} · ${currentOpp.strategyDesc.en}`}
            </p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">
              {lang === 'bn' ? 'বিশ্বাসের কয়েন মেশিন ও ভুল বোঝাবুঝি' : 'The Coin Machine & Miscommunication'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1.5 text-xs font-bold bg-[#FAFAFA] border-2 border-slate-900 rounded-lg text-slate-900">
              {memoryTag}
            </span>
            <span className="px-3 py-1.5 text-xs font-bold bg-amber-50 border-2 border-slate-900 rounded-lg text-slate-800">
              {BODY_LANGUAGE_CUES[bodyLang][lang]}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {OPPONENTS.map((opp, idx) => {
            const active = oppIdx === idx;
            return (
              <button
                key={opp.id}
                onClick={() => {
                  soundEngine.playClick();
                  setOppIdx(idx);
                  setHistory([]);
                  setLastFlash(null);
                  setPlayerTotal(0);
                  setOppTotal(0);
                  setRaihanGrudge(false);
                  setMatchFinished(false);
                  setAllComplete(false);
                  setBodyLang(opp.openingCue);
                  setDialogue({
                    bn: `${PEEPS[opp.id].name.bn}: চলুন বিশ্বাসের কয়েন মেশিনে ৫ রাউন্ড খেলি!`,
                    en: `${PEEPS[opp.id].name.en}: Ready for 5 rounds on the Trust Machine!`,
                  });
                }}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border-2 border-slate-900 transition-colors cursor-pointer ${
                  active ? 'bg-slate-900 text-white' : 'bg-[#FAFAFA] text-slate-800 hover:bg-slate-100'
                }`}
              >
                {idx + 1}. {PEEPS[opp.id].name[lang]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Centerpiece: Nicky Case Style Coin Machine Stage + 2x2 Matrix */}
      <TrustMachineStage
        lang={lang}
        opponentId={currentOpp.id}
        opponentBody={bodyLang}
        playerBody={playerBody}
        isRevealing={isRevealing}
        lastMove={
          lastFlash
            ? {
                playerActual: lastFlash.playerActual,
                oppMove: lastFlash.oppMove,
                playerGain: lastFlash.playerGain,
                oppGain: lastFlash.oppGain,
                miscommunication: lastFlash.miscommunication,
              }
            : null
        }
        playerScoreLabel={formatMoney(playerTotal, lang)}
        oppScoreLabel={formatMoney(oppTotal, lang)}
        dialogue={dialogue[lang]}
      />

      {/* Round Strip & Controls */}
      <div className="bg-white border-2 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_#0F172A] space-y-5">
        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((r) => {
            const rec = history[r - 1];
            return (
              <div
                key={r}
                className={`p-2.5 rounded-xl border-2 text-center text-xs ${
                  rec
                    ? rec.miscommunication
                      ? 'bg-amber-50 border-slate-900'
                      : rec.playerActual === 'C' && rec.oppMove === 'C'
                      ? 'bg-emerald-50 border-slate-900'
                      : 'bg-slate-100 border-slate-900'
                    : 'bg-[#FAFAFA] border-dashed border-slate-300 text-slate-400'
                }`}
              >
                <div className="font-mono-num font-bold text-slate-900">R{r}</div>
                {rec ? (
                  <div className="mt-1 space-y-0.5 text-slate-800">
                    <div>
                      {lang === 'bn' ? 'আপনি:' : 'You:'}{' '}
                      <strong>{rec.playerActual === 'C' ? (lang === 'bn' ? 'সহ' : 'C') : lang === 'bn' ? 'প্রত' : 'D'}</strong>
                    </div>
                    <div>
                      {lang === 'bn' ? 'সে:' : 'Bot:'}{' '}
                      <strong>{rec.oppMove === 'C' ? (lang === 'bn' ? 'সহ' : 'C') : lang === 'bn' ? 'প্রত' : 'D'}</strong>
                    </div>
                    {rec.miscommunication && (
                      <div className="text-[10px] font-bold text-amber-800">
                        {lang === 'bn' ? 'ভুল বোঝাবুঝি' : 'Noise!'}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-2">—</div>
                )}
              </div>
            );
          })}
        </div>

        {!matchFinished && !allComplete && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              disabled={isRevealing}
              onClick={() => playRound('C')}
              className="flex items-center justify-center gap-2 py-3.5 px-4 bg-blue-600 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-blue-700 active:translate-y-0.5 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Handshake className="w-4 h-4" />
              <span>{lang === 'bn' ? 'কয়েন দিন (সহযোগিতা)' : 'Cooperate (Put Coin)'}</span>
            </button>
            <button
              disabled={isRevealing}
              onClick={() => playRound('D')}
              className="flex items-center justify-center gap-2 py-3.5 px-4 bg-red-600 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-red-700 active:translate-y-0.5 disabled:opacity-50 transition-all cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{lang === 'bn' ? 'হাত গুটান (প্রতারণা)' : 'Cheat (Hold Back)'}</span>
            </button>
          </div>
        )}

        {matchFinished && !allComplete && (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-sm text-slate-800 leading-relaxed">
              {currentOpp.id === 'ayan' &&
                (lang === 'bn'
                  ? 'আয়ান (Copycat) আপনার আচরণের আয়না—ভালো থাকলে ভালো, প্রতারণা করলে পাল্টা আঘাত।'
                  : 'Ayan (Copycat) mirrors your exact last move—kind yet never a doormat.')}
              {currentOpp.id === 'mira' &&
                (lang === 'bn'
                  ? 'রাউন্ড ৩-এ ভুল বোঝাবুঝি হলেও মীরা (Copykitten) ক্ষমা করে দিয়েছেন!'
                  : 'Even with Round 3 miscommunication, Mira (Copykitten) forgave once and saved the relationship!')}
              {currentOpp.id === 'sabbir' &&
                (lang === 'bn'
                  ? 'সাব্বির (Always Cheat) কেবল আপনার সরলতার সুযোগ নেয়—এখানে অন্ধ সহযোগিতা কাজ করে না।'
                  : 'Sabbir (Always Cheat) exploits unconditional kindness—firm boundaries are essential.')}
              {currentOpp.id === 'raihan' &&
                (lang === 'bn'
                  ? 'রায়হান (Grudger) একবার ভুল বোঝাবুঝি হলেও আজীবন অভিমান ধরে রাখে।'
                  : 'Raihan (Grudger) never forgives even one perceived slip—one mistake ruins everything.')}
              {currentOpp.id === 'tania' &&
                (lang === 'bn'
                  ? 'তানিয়া (Detective) আপনাকে পরীক্ষা করে—যদি আপনি একবারও পাল্টা জবাব না দেন, সে আপনাকে শোষণ শুরু করে!'
                  : 'Tania (Detective) probes you—if you never push back against her Round 2 cheat, she exploits you endlessly!')}
            </div>
            <button
              onClick={handleNextOpponent}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
            >
              <span>
                {oppIdx < OPPONENTS.length - 1
                  ? lang === 'bn'
                    ? 'পরবর্তী চরিত্রের মুখোমুখি হোন'
                    : 'Face Next Personality'
                  : lang === 'bn'
                  ? 'সাইকোলজি পর্ব সমাপ্ত করুন'
                  : 'Complete Psychology Arena'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {allComplete && (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 border-2 border-slate-900 rounded-xl text-sm text-slate-800 leading-relaxed">
              <div className="flex items-center gap-2 font-bold text-emerald-900 mb-1">
                <AlertTriangle className="w-4 h-4" />
                <span>{lang === 'bn' ? 'সাইকোলজি অধ্যায় সম্পন্ন হয়েছে!' : 'Psychology Arena Complete!'}</span>
              </div>
              {lang === 'bn'
                ? 'এবার বাস্তব বিজনেস মডেলে এই মনস্তত্ত্ব ও গেম থিওরি প্রয়োগ করুন।'
                : 'Now apply these psychological & game-theory insights inside real Business Models.'}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'বিজনেস মডেল সিমুলেটরে যান' : 'Enter Business Simulator'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onReplay}
                className="inline-flex items-center gap-2 px-4 py-3 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'bn' ? 'আবার খেলুন' : 'Replay'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
