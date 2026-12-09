import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Handshake,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  BodyLanguageState,
  BusinessModelId,
  DecisionLogItem,
  Language,
  PlayerProgress,
} from '../types/game';
import { HumanCharacter } from './HumanCharacter';
import { soundEngine } from '../utils/audio';
import { formatMoney } from '../utils/storage';

interface BusinessSimulatorProps {
  lang: Language;
  activeModel: BusinessModelId;
  progress: PlayerProgress;
  onSelectModel: (id: BusinessModelId) => void;
  onBackHome: () => void;
  onRecordBusiness: (payload: {
    moduleId: string;
    capitalDelta: number;
    reputationDelta: number;
    logItem: DecisionLogItem;
  }) => void;
  onGoToEcosystem: () => void;
}

const BUSINESS_MODELS: {
  id: BusinessModelId;
  num: string;
  title: { bn: string; en: string };
  subtitle: { bn: string; en: string };
}[] = [
  {
    id: 'subscription',
    num: '01',
    title: { bn: 'সাবস্ক্রিপশন মডেল (Churn)', en: 'Subscription (Retention vs Churn)' },
    subtitle: {
      bn: 'মাসিক ফি, সেবার মান ও বাতিল নীতির স্বচ্ছতা কীভাবে গ্রাহক ধরে রাখে।',
      en: 'Test how pricing, quality budget, and transparent cancellation drive retention.',
    },
  },
  {
    id: 'freemium',
    num: '02',
    title: { bn: 'ফ্রিমিয়াম মডেল (Freemium)', en: 'Freemium Model' },
    subtitle: {
      bn: 'ফ্রি সুবিধায় আগে বিশ্বাস তৈরি বনাম আগ্রাসী পে-ওয়ালের ঝুঁকি।',
      en: 'Balance free-tier generosity and Pro conversion without irritating users.',
    },
  },
  {
    id: 'volume_vs_margin',
    num: '03',
    title: { bn: 'ভলিউম বনাম এক্সক্লুসিভ মার্জিন', en: 'Volume vs. Exclusive Margin' },
    subtitle: {
      bn: 'কম লাভে বেশি বিক্রি নাকি সীমিত ক্রেতা ও উচ্চ মানের কৌশল।',
      en: 'Navigate supply shocks and brand positioning across 4 market quarters.',
    },
  },
  {
    id: 'price_war',
    num: '04',
    title: { bn: 'দামের যুদ্ধ (Price War)', en: 'Price War' },
    subtitle: {
      bn: 'প্রতিদ্বন্দ্বী দাম কমালে যুদ্ধে নামবেন নাকি মান দিয়ে আলাদা হবেন?',
      en: 'Avoid mutual margin collapse against rival price undercuts.',
    },
  },
  {
    id: 'partnership',
    num: '05',
    title: { bn: 'পার্টনারশিপ ও নেটওয়ার্ক ইফেক্ট', en: 'Partnership & Referral Network' },
    subtitle: {
      bn: 'সহযোগী প্রতিষ্ঠানের সাথে যৌথ রেফারেল নেটওয়ার্ক গড়ে আয় বহুগুণ বাড়ান।',
      en: 'Compound partner trust and referral multipliers across 5 quarters.',
    },
  },
];

export const BusinessSimulator: React.FC<BusinessSimulatorProps> = ({
  lang,
  activeModel,
  progress,
  onSelectModel,
  onBackHome,
  onRecordBusiness,
  onGoToEcosystem,
}) => {
  const [replayKey, setReplayKey] = useState<number>(0);

  const currentIdx = BUSINESS_MODELS.findIndex((m) => m.id === activeModel);
  const currentMeta = BUSINESS_MODELS[currentIdx >= 0 ? currentIdx : 0];
  const prevModel = currentIdx > 0 ? BUSINESS_MODELS[currentIdx - 1] : null;
  const nextModel = currentIdx < BUSINESS_MODELS.length - 1 ? BUSINESS_MODELS[currentIdx + 1] : null;
  const isCompleted = progress.completedBusinessIds.includes(activeModel);

  const switchModel = (id: BusinessModelId) => {
    soundEngine.playClick();
    setReplayKey(0);
    onSelectModel(id);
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
              <span>{lang === 'bn' ? 'রিসেট মডেল' : 'Replay Model'}</span>
            </button>

            {prevModel && (
              <button
                onClick={() => switchModel(prevModel.id)}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-slate-800 bg-white border-2 border-slate-900 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{prevModel.num}</span>
              </button>
            )}

            {nextModel ? (
              <button
                onClick={() => switchModel(nextModel.id)}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-slate-900 bg-[#FBBF24] border-2 border-slate-900 rounded-xl hover:bg-amber-300 cursor-pointer"
              >
                <span>
                  {lang === 'bn' ? `পরবর্তী (${nextModel.num})` : `Next (${nextModel.num})`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onGoToEcosystem();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-900 bg-[#FBBF24] border-2 border-slate-900 border-b-4 rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'ইকোসিস্টেম স্যান্ডবক্স' : 'Ecosystem Sandbox'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="border-t-2 border-slate-200 pt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <span className="font-mono-num">
                {lang === 'bn' ? `বিজনেস মডেল ${currentMeta.num}/০৫` : `Business Model ${currentMeta.num}/05`}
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
              ? `মোট সম্পন্ন: ${progress.completedBusinessIds.length}/৫`
              : `Completed: ${progress.completedBusinessIds.length}/5`}
          </div>
        </div>
      </div>

      {activeModel === 'subscription' && (
        <SubscriptionSim
          key={`sub-${replayKey}`}
          lang={lang}
          onComplete={(delta, rep, log) =>
            onRecordBusiness({ moduleId: 'subscription', capitalDelta: delta, reputationDelta: rep, logItem: log })
          }
          onReplay={handleReplay}
          onNext={() => switchModel('freemium')}
        />
      )}

      {activeModel === 'freemium' && (
        <FreemiumSim
          key={`free-${replayKey}`}
          lang={lang}
          onComplete={(delta, rep, log) =>
            onRecordBusiness({ moduleId: 'freemium', capitalDelta: delta, reputationDelta: rep, logItem: log })
          }
          onReplay={handleReplay}
          onNext={() => switchModel('volume_vs_margin')}
        />
      )}

      {activeModel === 'volume_vs_margin' && (
        <VolumeVsMarginSim
          key={`vol-${replayKey}`}
          lang={lang}
          onComplete={(delta, rep, log) =>
            onRecordBusiness({ moduleId: 'volume_vs_margin', capitalDelta: delta, reputationDelta: rep, logItem: log })
          }
          onReplay={handleReplay}
          onNext={() => switchModel('price_war')}
        />
      )}

      {activeModel === 'price_war' && (
        <PriceWarSim
          key={`war-${replayKey}`}
          lang={lang}
          reputation={progress.reputation}
          onComplete={(delta, rep, log) =>
            onRecordBusiness({ moduleId: 'price_war', capitalDelta: delta, reputationDelta: rep, logItem: log })
          }
          onReplay={handleReplay}
          onNext={() => switchModel('partnership')}
        />
      )}

      {activeModel === 'partnership' && (
        <PartnershipSim
          key={`partner-${replayKey}`}
          lang={lang}
          reputation={progress.reputation}
          onComplete={(delta, rep, log) =>
            onRecordBusiness({ moduleId: 'partnership', capitalDelta: delta, reputationDelta: rep, logItem: log })
          }
          onReplay={handleReplay}
          onNext={onGoToEcosystem}
        />
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. SUBSCRIPTION MODEL SIMULATOR                                            */
/* -------------------------------------------------------------------------- */
const SubscriptionSim: React.FC<{
  lang: Language;
  onComplete: (delta: number, rep: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, onComplete, onReplay, onNext }) => {
  const [quarter, setQuarter] = useState<number>(1);
  const [price, setPrice] = useState<number>(500);
  const [qualityBudget, setQualityBudget] = useState<number>(4500);
  const [easyCancel, setEasyCancel] = useState<boolean>(true);
  const [subscribers, setSubscribers] = useState<number>(120);
  const [churnRate, setChurnRate] = useState<number>(6);
  const [cumulativeProfit, setCumulativeProfit] = useState<number>(0);
  const [done, setDone] = useState<boolean>(false);
  const [taniaBody, setTaniaBody] = useState<BodyLanguageState>('calm');
  const [taniaMsg, setTaniaMsg] = useState<{ bn: string; en: string }>({
    bn: 'আমি নিয়মিত আপনার সার্ভিস ব্যবহার করি। দাম, মান আর বাতিল করার নিয়ম স্বচ্ছ থাকলে দীর্ঘদিন থাকব।',
    en: 'I subscribe monthly. Keep pricing fair, quality strong, and cancellation honest, and I will stay.',
  });

  const runQuarter = () => {
    const valueScore = qualityBudget / 100 - price / 25;
    const cancelTrustBonus = easyCancel ? 8 : -16;
    const newChurn = Math.max(2, Math.min(48, Math.round(14 - valueScore * 0.45 - cancelTrustBonus * 0.6)));
    const organicGrowth = easyCancel && valueScore >= 10 ? 32 : valueScore >= 0 ? 18 : 6;
    const retained = Math.round(subscribers * (1 - newChurn / 100));
    const nextSubs = Math.max(15, retained + organicGrowth);

    const quarterRevenue = nextSubs * price * 0.22;
    const quarterProfit = Math.round(quarterRevenue - qualityBudget);
    const nextTotal = cumulativeProfit + quarterProfit;

    setSubscribers(nextSubs);
    setChurnRate(newChurn);
    setCumulativeProfit(nextTotal);

    if (!easyCancel) {
      soundEngine.playBetrayal();
      setTaniaBody('furrow_brow');
      setTaniaMsg({
        bn: 'বাতিল করতে গিয়ে দেখি লুকানো শর্ত আর জটিল ফর্ম! আমি বন্ধুদেরও সতর্ক করে দিয়েছি।',
        en: 'Hidden lock-in fees when trying to cancel?! I am warning my friends away!',
      });
    } else if (newChurn <= 8) {
      soundEngine.playTrustHarmony();
      setTaniaBody('warm_smile');
      setTaniaMsg({
        bn: 'সার্ভিসের মান দারুণ, আর চাইলে সহজে বন্ধ করা যায়—এটাই আসল ভরসা!',
        en: 'Great quality and 1-click cancellation—that transparency earns loyalty!',
      });
    } else if (price > 850) {
      soundEngine.playWhisperAlert();
      setTaniaBody('scratch_head');
      setTaniaMsg({
        bn: 'দাম একটু বেশি হয়ে যাচ্ছে—মান না বাড়ালে অনেকে ছেড়ে দেবে।',
        en: 'Price feels steep unless quality rises to match it.',
      });
    } else {
      soundEngine.playClick();
      setTaniaBody('calm');
      setTaniaMsg({
        bn: 'সেবা চলছে, তবে গ্রাহক ধরে রাখতে মানের দিকে আরেকটু নজর দেওয়া ভালো।',
        en: 'Solid quarter, though improving service value would cut churn further.',
      });
    }

    if (quarter >= 4) {
      setDone(true);
      const repDelta = easyCancel && newChurn <= 12 ? 6 : !easyCancel ? -6 : 1;
      onComplete(Math.round(nextTotal * 0.35), repDelta, {
        id: `sub-${Date.now()}`,
        category: 'business',
        title: { bn: 'সাবস্ক্রিপশন মডেল (Retention vs Churn)', en: 'Subscription Model (Churn)' },
        choice: {
          bn: `${nextSubs} সক্রিয় গ্রাহক · Churn ${newChurn}%`,
          en: `${nextSubs} active subs · ${newChurn}% churn`,
        },
        capitalDelta: Math.round(nextTotal * 0.35),
        reputationDelta: repDelta,
        insight: easyCancel
          ? {
              bn: 'সহজ বাতিল নীতি ও মানসম্মত সেবায় গ্রাহকের আস্থা তৈরি হয়েছে।',
              en: 'Honest cancellation and steady value kept churn low and trust high.',
            }
          : {
              bn: 'লুকানো শর্ত (Dark Pattern) দিয়ে আটকে রাখায় Churn ও বদনাম বেড়েছে।',
              en: 'Dark-pattern lock-in boosted short cashflow but spiked churn & backlash.',
            },
      });
    } else {
      setQuarter((q) => q + 1);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter characterId="tania" lang={lang} bodyLanguage={taniaBody} dialogue={taniaMsg[lang]} />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'bn' ? `বিজনেস ০১ · ত্রৈমাসিক ${quarter}/৪` : `Business 01 · Quarter ${quarter}/4`}
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              {lang === 'bn' ? 'সাবস্ক্রিপশন ও গ্রাহক ধরে রাখার লড়াই' : 'Recurring Revenue vs. Customer Churn'}
            </h3>
          </div>
          <div className="flex gap-5 text-right">
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'সক্রিয় গ্রাহক' : 'Subscribers'}</p>
              <p className="text-lg font-bold font-mono-num text-slate-900">{subscribers}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Churn</p>
              <p className={`text-lg font-bold font-mono-num ${churnRate > 15 ? 'text-red-700' : 'text-emerald-700'}`}>
                {churnRate}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'নিট লাভ' : 'Net Profit'}</p>
              <p className="text-lg font-bold font-mono-num text-emerald-700">{formatMoney(cumulativeProfit, lang)}</p>
            </div>
          </div>
        </div>

        {!done ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">
                  {lang === 'bn' ? 'মাসিক সাবস্ক্রিপশন ফি' : 'Monthly Subscription Fee'}
                </span>
                <span className="font-mono-num font-bold text-slate-900">{formatMoney(price, lang)}</span>
              </div>
              <input
                type="range"
                min={250}
                max={1200}
                step={50}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full game-slider"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">
                  {lang === 'bn' ? 'সেবার মান উন্নয়ন বাজেট' : 'Service Quality Budget'}
                </span>
                <span className="font-mono-num font-bold text-slate-900">{formatMoney(qualityBudget, lang)}</span>
              </div>
              <input
                type="range"
                min={1500}
                max={9000}
                step={500}
                value={qualityBudget}
                onChange={(e) => setQualityBudget(Number(e.target.value))}
                className="w-full game-slider"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setEasyCancel(true)}
                className={`p-3.5 text-left rounded-xl border-2 text-xs cursor-pointer transition-all ${
                  easyCancel
                    ? 'bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_#FBBF24]'
                    : 'bg-white text-slate-700 border-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold">{lang === 'bn' ? 'স্বচ্ছ ১-ক্লিকে বাতিল' : '1-Click Transparent Cancel'}</div>
                <div className="opacity-80 mt-0.5">
                  {lang === 'bn' ? 'গ্রাহক চাইলে বাধা ছাড়া বের হতে পারেন' : 'Users can leave freely anytime'}
                </div>
              </button>
              <button
                onClick={() => setEasyCancel(false)}
                className={`p-3.5 text-left rounded-xl border-2 text-xs cursor-pointer transition-all ${
                  !easyCancel
                    ? 'bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_#FBBF24]'
                    : 'bg-white text-slate-700 border-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold">{lang === 'bn' ? 'লুকানো শর্ত ও জটিল বাতিল' : 'Hidden Lock-in Friction'}</div>
                <div className="opacity-80 mt-0.5">
                  {lang === 'bn' ? 'বাতিল কঠিন করে সাময়িক আয় আটকানো' : 'Trap users to delay cancellations'}
                </div>
              </button>
            </div>

            <button
              onClick={runQuarter}
              className="w-full py-3 px-4 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
            >
              {lang === 'bn' ? `ত্রৈমাসিক ${quarter} পরিচালনা করুন` : `Run Quarter ${quarter}`}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'সাবস্ক্রিপশন ব্যবসায় আসল শক্তি হলো Retention। স্বচ্ছ নিয়ম ও ধারাবাহিক মান থাকলে গ্রাহক নিজেই থেকে যায়।'
                : 'In subscriptions, retention beats trapping users. Transparency builds word-of-mouth compounding.'}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পরবর্তী মডেল: ফ্রিমিয়াম' : 'Next Model: Freemium'}</span>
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
/* 2. FREEMIUM MODEL SIMULATOR                                                */
/* -------------------------------------------------------------------------- */
const FreemiumSim: React.FC<{
  lang: Language;
  onComplete: (delta: number, rep: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, onComplete, onReplay, onNext }) => {
  const [quarter, setQuarter] = useState<number>(1);
  const [freeGenerosity, setFreeGenerosity] = useState<number>(60);
  const [proPrice, setProPrice] = useState<number>(800);
  const [aggressiveWall, setAggressiveWall] = useState<boolean>(false);
  const [freeUsers, setFreeUsers] = useState<number>(800);
  const [conversion, setConversion] = useState<number>(4.5);
  const [profit, setProfit] = useState<number>(0);
  const [done, setDone] = useState<boolean>(false);
  const [hasanBody, setHasanBody] = useState<BodyLanguageState>('calm');
  const [hasanMsg, setHasanMsg] = useState<{ bn: string; en: string }>({
    bn: 'আগে ফ্রি ভার্সন ব্যবহার করে দেখতে চাই—কাজে লাগলে তবেই টাকা দিয়ে প্রো নেব!',
    en: 'I want to test the free tier first—if I trust it, I will gladly upgrade to Pro!',
  });

  const runQuarter = () => {
    const trustFactor = aggressiveWall ? -14 : freeGenerosity >= 45 ? 12 : -6;
    const nextFreeUsers = Math.max(
      200,
      Math.round(freeUsers * (aggressiveWall ? 0.86 : 1.24) + freeGenerosity * 4)
    );
    const idealSweetSpot = freeGenerosity >= 45 && freeGenerosity <= 70 ? 2.8 : 0.9;
    const priceResistance = proPrice > 1200 ? 0.55 : proPrice < 600 ? 1.25 : 1.0;
    const nextConv = Number(
      Math.max(0.8, Math.min(12.5, (2.2 + idealSweetSpot + trustFactor * 0.12) * priceResistance)).toFixed(1)
    );

    const paidUsers = Math.round((nextFreeUsers * nextConv) / 100);
    const serverCost = nextFreeUsers * 4.5;
    const qProfit = Math.round(paidUsers * proPrice * 0.35 - serverCost);
    const totalProfit = profit + qProfit;

    setFreeUsers(nextFreeUsers);
    setConversion(nextConv);
    setProfit(totalProfit);

    if (aggressiveWall) {
      soundEngine.playBetrayal();
      setHasanBody('fidget_fingers');
      setHasanMsg({
        bn: 'প্রতি ক্লিকে টাকা চাইছেন! বিশ্বাস তৈরির আগেই বিরক্তিকর পে-ওয়াল দেখলে মানুষ অ্যাপ মুছে দেয়।',
        en: 'Paywalls on every click! Pushing too hard before earning trust kills conversion.',
      });
    } else if (freeGenerosity > 82) {
      soundEngine.playWhisperAlert();
      setHasanBody('warm_smile');
      setHasanMsg({
        bn: 'ফ্রি ভার্সনেই তো সব কাজ হয়ে যাচ্ছে—আমার প্রো কেনার আর দরকারই পড়ছে না!',
        en: 'The free tier already gives away everything—why would I pay for Pro?',
      });
    } else if (nextConv >= 5) {
      soundEngine.playTrustHarmony();
      setHasanBody('confident');
      setHasanMsg({
        bn: 'ফ্রি ভার্সনে ভরসা পেয়েছি বলেই এবার নির্দ্বিধায় প্রো ভার্সন কিনে নিলাম!',
        en: 'The free tier proved real value, so upgrading to Pro felt natural!',
      });
    } else {
      soundEngine.playClick();
      setHasanBody('scratch_head');
      setHasanMsg({
        bn: 'ভালোই লাগছে, তবে প্রো ভার্সনের দাম আরেকটু নাগালের মধ্যে হলে রূপান্তর বাড়বে।',
        en: 'Helpful product, though Pro pricing feels slightly steep.',
      });
    }

    if (quarter >= 4) {
      setDone(true);
      const repDelta = !aggressiveWall && nextConv >= 4 ? 5 : aggressiveWall ? -5 : 1;
      onComplete(Math.round(totalProfit * 0.35), repDelta, {
        id: `freemium-${Date.now()}`,
        category: 'business',
        title: { bn: 'ফ্রিমিয়াম মডেল (Trust-to-Paid)', en: 'Freemium Model' },
        choice: {
          bn: `${nextFreeUsers} ফ্রি ইউজার · ${nextConv}% রূপান্তর`,
          en: `${nextFreeUsers} free users · ${nextConv}% paid conversion`,
        },
        capitalDelta: Math.round(totalProfit * 0.35),
        reputationDelta: repDelta,
        insight:
          !aggressiveWall && freeGenerosity >= 45 && freeGenerosity <= 75
            ? {
                bn: 'ফ্রি ভার্সনে প্রকৃত উপকার দিয়ে বিশ্বাস তৈরি করায় স্বতঃস্ফূর্ত রূপান্তর হয়েছে।',
                en: 'Delivering genuine free value triggered reciprocity and strong upgrades.',
              }
            : {
                bn: 'অতিরিক্ত পে-ওয়াল বা ভারসাম্যহীন ফ্রি টিয়ারে রূপান্তর বাধাগ্রস্ত হয়েছে।',
                en: 'Aggressive paywalls or over-generous free limits hurt profitability.',
              },
      });
    } else {
      setQuarter((q) => q + 1);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter characterId="hasan" lang={lang} bodyLanguage={hasanBody} dialogue={hasanMsg[lang]} />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'bn' ? `বিজনেস ০২ · ত্রৈমাসিক ${quarter}/৪` : `Business 02 · Quarter ${quarter}/4`}
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              {lang === 'bn' ? 'ফ্রি সুবিধায় বিশ্বাস বনাম পেইড আপগ্রেড' : 'Free Value Trust vs. Paid Conversion'}
            </h3>
          </div>
          <div className="flex gap-5 text-right">
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'ফ্রি ইউজার' : 'Free Users'}</p>
              <p className="text-lg font-bold font-mono-num text-slate-900">{freeUsers}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'রূপান্তর' : 'Conversion'}</p>
              <p className="text-lg font-bold font-mono-num text-emerald-700">{conversion}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'নিট আয়' : 'Net Profit'}</p>
              <p className="text-lg font-bold font-mono-num text-slate-900">{formatMoney(profit, lang)}</p>
            </div>
          </div>
        </div>

        {!done ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">
                  {lang === 'bn' ? 'ফ্রি ভার্সনে কতটুকু সুবিধা দেবেন?' : 'Free Tier Generosity'}
                </span>
                <span className="font-mono-num font-bold text-slate-900">{freeGenerosity}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={95}
                step={5}
                value={freeGenerosity}
                onChange={(e) => setFreeGenerosity(Number(e.target.value))}
                className="w-full game-slider"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">
                  {lang === 'bn' ? 'প্রো ভার্সনের মূল্য' : 'Pro Upgrade Price'}
                </span>
                <span className="font-mono-num font-bold text-slate-900">{formatMoney(proPrice, lang)}</span>
              </div>
              <input
                type="range"
                min={300}
                max={1800}
                step={100}
                value={proPrice}
                onChange={(e) => setProPrice(Number(e.target.value))}
                className="w-full game-slider"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setAggressiveWall(false)}
                className={`p-3.5 text-left rounded-xl border-2 text-xs cursor-pointer transition-all ${
                  !aggressiveWall
                    ? 'bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_#FBBF24]'
                    : 'bg-white text-slate-700 border-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold">{lang === 'bn' ? 'ধীরে ধীরে বিশ্বাস তৈরি' : 'Trust-First Onboarding'}</div>
                <div className="opacity-80 mt-0.5">
                  {lang === 'bn' ? 'দরকার বুঝে ভদ্রভাবে প্রো প্রস্তাব' : 'Prompt upgrades after real value'}
                </div>
              </button>
              <button
                onClick={() => setAggressiveWall(true)}
                className={`p-3.5 text-left rounded-xl border-2 text-xs cursor-pointer transition-all ${
                  aggressiveWall
                    ? 'bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_#FBBF24]'
                    : 'bg-white text-slate-700 border-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold">{lang === 'bn' ? 'আগ্রাসী পে-ওয়াল' : 'Aggressive Paywalls'}</div>
                <div className="opacity-80 mt-0.5">
                  {lang === 'bn' ? 'প্রতি ধাপে পপ-আপ দিয়ে চাপ সৃষ্টি' : 'Nagging popups on every action'}
                </div>
              </button>
            </div>

            <button
              onClick={runQuarter}
              className="w-full py-3 px-4 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
            >
              {lang === 'bn' ? `ত্রৈমাসিক ${quarter} ফলাফল দেখুন` : `Run Quarter ${quarter}`}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'ফ্রিমিয়াম হলো Reciprocity-এর বাস্তব প্রয়োগ: আগে বিনামূল্যে প্রকৃত মূল্য দিলে গ্রাহক বিশ্বাসের কারণেই প্রিমিয়াম কেনে।'
                : 'Freemium thrives on Reciprocity: earn gratitude first with a genuinely useful free tier.'}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পরবর্তী: বেশি বিক্রি বনাম উচ্চ মান' : 'Next: Volume vs. Exclusive'}</span>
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
/* 3. HIGH-VOLUME LOW-MARGIN VS HIGH-MARGIN EXCLUSIVE                         */
/* -------------------------------------------------------------------------- */
const MARKET_EVENTS = {
  bn: [
    'সাধারণ বাজার: ক্রেতারা দাম এবং মান দুটোই খুঁজছেন।',
    'সরবরাহ সংকট: কাঁচামালের দাম ২৫% বেড়েছে!',
    'সস্তা প্রতিযোগী: বাজারে কম দামের নকল পণ্য ঢুকেছে।',
    'উৎসবের মৌসুম: ক্রেতারা নির্ভরযোগ্য ব্র্যান্ড খুঁজছেন।',
  ],
  en: [
    'Normal Market: Buyers weigh both price and quality.',
    'Supply Shock: Raw material costs jumped 25%!',
    'Copycat Wave: Cheap knock-offs flooded the market.',
    'Peak Season: Customers seek trusted, dependable brands.',
  ],
};

const VolumeVsMarginSim: React.FC<{
  lang: Language;
  onComplete: (delta: number, rep: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, onComplete, onReplay, onNext }) => {
  const [quarter, setQuarter] = useState<number>(1);
  const [strategy, setStrategy] = useState<'volume' | 'exclusive'>('exclusive');
  const [qualityFocus, setQualityFocus] = useState<number>(75);
  const [profit, setProfit] = useState<number>(0);
  const [brandTrust, setBrandTrust] = useState<number>(70);
  const [done, setDone] = useState<boolean>(false);
  const [farhanaBody, setFarhanaBody] = useState<BodyLanguageState>('confident');
  const [farhanaMsg, setFarhanaMsg] = useState<{ bn: string; en: string }>({
    bn: 'আমি বেশি দাম দিতে রাজি, কিন্তু পণ্যের মান আর আভিজাত্যে কোনো ছাড় দিলে আর ফিরে আসব না।',
    en: 'I happily pay premium prices, but cut corners on craftsmanship once and I will never return.',
  });

  const runQuarter = () => {
    let qProfit = 0;
    let trustShift = 0;

    if (strategy === 'volume') {
      const baseUnits = quarter === 3 ? 280 : 420;
      const unitMargin = quarter === 2 ? 12 : 24;
      const qualityPenalty = qualityFocus < 45 ? -10 : 3;
      qProfit = Math.round(baseUnits * unitMargin - qualityFocus * 45);
      trustShift = qualityPenalty;
    } else {
      const units = qualityFocus >= 65 ? 85 : 42;
      const margin = qualityFocus >= 65 ? 150 : 95;
      qProfit = Math.round(units * margin - qualityFocus * 60);
      trustShift = qualityFocus >= 65 ? 7 : -12;
    }

    const nextProfit = profit + qProfit;
    const nextTrust = Math.max(15, Math.min(100, brandTrust + trustShift));
    setProfit(nextProfit);
    setBrandTrust(nextTrust);

    if (strategy === 'exclusive' && qualityFocus < 60) {
      soundEngine.playBetrayal();
      setFarhanaBody('guarded');
      setFarhanaMsg({
        bn: 'দাম নিচ্ছেন প্রিমিয়াম, অথচ মানে এত ঘাটতি! প্রিমিয়াম ক্রেতাদের বিশ্বাস ভাঙলে ফেরা কঠিন।',
        en: 'Charging luxury prices while cutting quality?! Luxury buyers never forgive broken trust.',
      });
    } else if (strategy === 'exclusive' && qualityFocus >= 70) {
      soundEngine.playTrustHarmony();
      setFarhanaBody('warm_smile');
      setFarhanaMsg({
        bn: 'নিখুঁত মান! এই আস্থার কারণেই আমি আরও তিনজন বন্ধুকে আপনার কথা বলেছি।',
        en: 'Flawless craftsmanship! I just referred three more executive clients to you.',
      });
    } else if (quarter === 2 && strategy === 'volume') {
      soundEngine.playWhisperAlert();
      setFarhanaBody('scratch_head');
      setFarhanaMsg({
        bn: 'কাঁচামালের দাম বাড়ায় কম মার্জিনের ব্যবসায় লাভ প্রায় তলানিতে ঠেকেছে!',
        en: 'Supply shock crushed thin-margin profits this quarter!',
      });
    } else {
      soundEngine.playClick();
      setFarhanaBody('calm');
      setFarhanaMsg({
        bn: 'বেশি বিক্রির মডেলের সাথে মান ধরে রাখা চ্যালেঞ্জিং, তবে বাজার ভালো চলছে।',
        en: 'Steady volume—balancing cost and consistency remains the key.',
      });
    }

    if (quarter >= 4) {
      setDone(true);
      const repDelta = nextTrust >= 75 ? 6 : nextTrust < 50 ? -5 : 2;
      onComplete(Math.round(nextProfit * 0.45), repDelta, {
        id: `margin-${Date.now()}`,
        category: 'business',
        title: { bn: 'ভলিউম বনাম এক্সক্লুসিভ মার্জিন', en: 'Volume vs. Exclusive Margin' },
        choice:
          strategy === 'exclusive'
            ? { bn: 'উচ্চ মান ও এক্সক্লুসিভ মার্জিন', en: 'High-Margin Exclusive Positioning' }
            : { bn: 'কম লাভে বেশি বিক্রি', en: 'High-Volume Low-Margin' },
        capitalDelta: Math.round(nextProfit * 0.45),
        reputationDelta: repDelta,
        insight:
          strategy === 'exclusive' && nextTrust >= 75
            ? {
                bn: 'উচ্চ মার্জিন তখনই টিকে যখন পণ্যের মান ও ব্র্যান্ডের প্রতিশ্রুতি অটুট থাকে।',
                en: 'Exclusive margins thrive when quality promises are strictly kept.',
              }
            : {
                bn: 'কম মার্জিনে টিকে থাকতে হলে সরবরাহ সংকটে খরচ নিয়ন্ত্রণের ক্ষমতা থাকতে হয়।',
                en: 'Low-margin volume is fragile when input costs spike.',
              },
      });
    } else {
      setQuarter((q) => q + 1);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter characterId="farhana" lang={lang} bodyLanguage={farhanaBody} dialogue={farhanaMsg[lang]} />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'bn' ? `বিজনেস ০৩ · ত্রৈমাসিক ${quarter}/৪` : `Business 03 · Quarter ${quarter}/4`}
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              {lang === 'bn' ? 'বেশি বিক্রি-কম লাভ বনাম সীমিত গ্রাহক-উচ্চ মান' : 'High-Volume Low-Margin vs. High-Margin Exclusive'}
            </h3>
          </div>
          <div className="flex gap-5 text-right">
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'ব্র্যান্ড আস্থা' : 'Brand Trust'}</p>
              <p className="text-lg font-bold font-mono-num text-slate-900">{brandTrust}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'মোট লাভ' : 'Total Profit'}</p>
              <p className="text-lg font-bold font-mono-num text-emerald-700">{formatMoney(profit, lang)}</p>
            </div>
          </div>
        </div>

        <div className="p-3.5 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-xs font-bold text-slate-800">
          {lang === 'bn' ? 'বাজার পরিস্থিতি: ' : 'Market Event: '}
          {MARKET_EVENTS[lang][quarter - 1]}
        </div>

        {!done ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setStrategy('volume')}
                className={`p-4 text-left rounded-xl border-2 cursor-pointer transition-all ${
                  strategy === 'volume'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_#FBBF24]'
                    : 'bg-white text-slate-800 border-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold text-sm">High-Volume · Low-Margin</div>
                <p className="text-xs opacity-80 mt-1">
                  {lang === 'bn' ? 'কম দামে প্রচুর বিক্রি, কিন্তু সংকটে ঝুঁকি।' : 'Mass scale on thin margins; vulnerable to cost spikes.'}
                </p>
              </button>
              <button
                onClick={() => setStrategy('exclusive')}
                className={`p-4 text-left rounded-xl border-2 cursor-pointer transition-all ${
                  strategy === 'exclusive'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_#FBBF24]'
                    : 'bg-white text-slate-800 border-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold text-sm">High-Margin · Exclusive</div>
                <p className="text-xs opacity-80 mt-1">
                  {lang === 'bn' ? 'সীমিত ক্রেতা ও উচ্চ লাভ, কিন্তু মানে কোনো ছাড় নয়।' : 'Select clients & rich margins; requires strict quality.'}
                </p>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">
                  {lang === 'bn' ? 'গুণগত মান ও কারুকার্যে বিনিয়োগ' : 'Quality & Craftsmanship Investment'}
                </span>
                <span className="font-mono-num font-bold text-slate-900">{qualityFocus}%</span>
              </div>
              <input
                type="range"
                min={25}
                max={95}
                step={5}
                value={qualityFocus}
                onChange={(e) => setQualityFocus(Number(e.target.value))}
                className="w-full game-slider"
              />
            </div>

            <button
              onClick={runQuarter}
              className="w-full py-3 px-4 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
            >
              {lang === 'bn' ? `ত্রৈমাসিক ${quarter} পরিচালনা করুন` : `Run Quarter ${quarter}`}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'বাজারের কৌশল ও পণ্যের মানের মধ্যে সামঞ্জস্য থাকা জরুরি।'
                : 'Pricing strategy and quality delivery must match—buyers punish broken positioning.'}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পরবর্তী: দামের যুদ্ধ (Price War)' : 'Next: Price War'}</span>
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
/* 4. PRICE WAR SIMULATOR                                                     */
/* -------------------------------------------------------------------------- */
type PriceWarMove = 'cut' | 'fair' | 'differentiate';

const PriceWarSim: React.FC<{
  lang: Language;
  reputation: number;
  onComplete: (delta: number, rep: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, reputation, onComplete, onReplay, onNext }) => {
  const [quarter, setQuarter] = useState<number>(1);
  const [myProfit, setMyProfit] = useState<number>(0);
  const [bikramProfit, setBikramProfit] = useState<number>(0);
  const [marketMargin, setMarketMargin] = useState<number>(32);
  const [lastPlayerMove, setLastPlayerMove] = useState<PriceWarMove | null>(null);
  const [bikramBody, setBikramBody] = useState<BodyLanguageState>(reputation >= 60 ? 'calm' : 'rub_hands');
  const [bikramMsg, setBikramMsg] = useState<{ bn: string; en: string }>({
    bn: 'পাশের দোকানেই আমি বসছি! আপনি কি দাম ২০% কমিয়ে যুদ্ধ শুরু করবেন, নাকি মান ধরে রাখবেন?',
    en: 'Our shops sit side-by-side! Will you slash prices -20% for share, or protect industry margins?',
  });
  const [history, setHistory] = useState<{ q: number; you: PriceWarMove; rival: PriceWarMove; gain: number }[]>([]);
  const [done, setDone] = useState<boolean>(false);

  const playQuarter = (move: PriceWarMove) => {
    let rivalMove: PriceWarMove = 'fair';
    if (quarter === 1) rivalMove = reputation >= 62 ? 'fair' : 'cut';
    else if (lastPlayerMove === 'cut') rivalMove = 'cut';
    else if (lastPlayerMove === 'differentiate') rivalMove = 'fair';

    let myGain = 0;
    let rGain = 0;
    let marginDelta = 0;

    if (move === 'cut' && rivalMove !== 'cut') {
      myGain = 5200;
      rGain = 600;
      marginDelta = -6;
      soundEngine.playBetrayal();
      setBikramBody('furrow_brow');
      setBikramMsg({
        bn: 'দাম ২০% কমিয়ে আমার ক্রেতা টানলেন? পরের কোয়ার্টারে আমিও ২৫% ছাড় দেব!',
        en: 'Slashing prices -20% to steal buyers?! Watch me match your cut next quarter!',
      });
    } else if (move === 'cut' && rivalMove === 'cut') {
      myGain = 850;
      rGain = 850;
      marginDelta = -7;
      soundEngine.playBetrayal();
      setBikramBody('guarded');
      setBikramMsg({
        bn: 'দাম কমানোর যুদ্ধে দুজনেরই মার্জিন তলানিতে! ক্রেতা বাড়লেও লাভ শূন্য!',
        en: 'Mutual price war gutted margins for both of us—busy stores, empty profits!',
      });
    } else if (move === 'differentiate' && rivalMove === 'cut') {
      myGain = 4100;
      rGain = 1900;
      marginDelta = 2;
      soundEngine.playTrustHarmony();
      setBikramBody('scratch_head');
      setBikramMsg({
        bn: 'আমি সস্তা ছাড় দিয়েও আপনার প্রিমিয়াম ক্রেতাদের ভাঙাতে পারলাম না!',
        en: 'Even with discounts, buyers stayed with you for the added service quality!',
      });
    } else if (move === 'differentiate') {
      myGain = Math.round(4400 * (marketMargin / 30));
      rGain = Math.round(3500 * (marketMargin / 30));
      marginDelta = 3;
      soundEngine.playTrustHarmony();
      setBikramBody('warm_smile');
      setBikramMsg({
        bn: 'দাম না কমিয়ে মান বাড়ানোয় পুরো বাজারেরই লাভের হার বেড়েছে!',
        en: 'Competing on quality instead of discounts kept margins healthy for everyone!',
      });
    } else if (rivalMove === 'cut') {
      myGain = 1400;
      rGain = 5000;
      marginDelta = -3;
      soundEngine.playWhisperAlert();
      setBikramBody('rub_hands');
      setBikramMsg({
        bn: 'আপনি দাম ধরে রাখলেন, আর আমি ফ্ল্যাশ সেলে বাজার তুলে নিলাম!',
        en: 'You held price while I grabbed deal-hunters with a flash sale!',
      });
    } else {
      myGain = Math.round(3400 * (marketMargin / 30));
      rGain = Math.round(3400 * (marketMargin / 30));
      marginDelta = 1;
      soundEngine.playCoinGain();
      setBikramBody('confident');
      setBikramMsg({
        bn: 'ন্যায্য দাম রাখায় দুজনেই সুস্থ মুনাফা পাচ্ছি।',
        en: 'Holding fair pricing keeps both businesses profitable.',
      });
    }

    const nextMargin = Math.max(8, Math.min(44, marketMargin + marginDelta));
    const nextMyProfit = myProfit + myGain;
    const nextRivalProfit = bikramProfit + rGain;
    const nextHist = [...history, { q: quarter, you: move, rival: rivalMove, gain: myGain }];

    setMarketMargin(nextMargin);
    setMyProfit(nextMyProfit);
    setBikramProfit(nextRivalProfit);
    setLastPlayerMove(move);
    setHistory(nextHist);

    if (quarter >= 5) {
      setDone(true);
      const cutCount = nextHist.filter((x) => x.you === 'cut').length;
      const diffCount = nextHist.filter((x) => x.you === 'differentiate').length;
      const repDelta = diffCount >= 2 && cutCount === 0 ? 6 : cutCount >= 2 ? -5 : 2;
      onComplete(Math.round(nextMyProfit * 0.35), repDelta, {
        id: `pricewar-${Date.now()}`,
        category: 'business',
        title: { bn: 'দামের যুদ্ধ (Price War)', en: 'Price War' },
        choice: {
          bn: `মার্জিন ${nextMargin}% · আয় ${formatMoney(nextMyProfit, 'bn')}`,
          en: `Margin ${nextMargin}% · Profit ${formatMoney(nextMyProfit, 'en')}`,
        },
        capitalDelta: Math.round(nextMyProfit * 0.35),
        reputationDelta: repDelta,
        insight:
          nextMargin >= 26
            ? {
                bn: 'দাম না কমিয়ে গুণমান ও সেবায় এগিয়ে থাকায় মার্জিন ও আয় সুরক্ষিত ছিল।',
                en: 'Competing on quality rather than slashing prices protected long-term margins.',
              }
            : {
                bn: 'দাম কমানোর প্রতিযোগিতায় (Race to the Bottom) দুপক্ষেরই মুনাফা ক্ষয় হয়েছে।',
                en: 'Repeated price cuts triggered a race to the bottom.',
              },
      });
    } else {
      setQuarter((q) => q + 1);
    }
  };

  const labelMove = (m: PriceWarMove) =>
    lang === 'bn'
      ? m === 'cut'
        ? 'দাম কমানো'
        : m === 'fair'
        ? 'ন্যায্য দাম'
        : 'মান উন্নয়ন'
      : m === 'cut'
      ? 'Cut -20%'
      : m === 'fair'
      ? 'Fair Price'
      : 'Quality Edge';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter
          characterId="bikram"
          lang={lang}
          bodyLanguage={bikramBody}
          dialogue={bikramMsg[lang]}
          memoryTag={lang === 'bn' ? `বাজার মার্জিন: ${marketMargin}%` : `Market Margin: ${marketMargin}%`}
        />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'bn' ? `বিজনেস ০৪ · ত্রৈমাসিক ${quarter}/৫` : `Business 04 · Quarter ${quarter}/5`}
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              {lang === 'bn' ? 'দামের যুদ্ধ বনাম গুণমানের স্বাতন্ত্র্য' : 'Price War vs. Quality Differentiation'}
            </h3>
          </div>
          <div className="flex gap-5 text-right">
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'আপনার আয়' : 'Your Profit'}</p>
              <p className="text-lg font-bold font-mono-num text-emerald-700">{formatMoney(myProfit, lang)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'বিক্রমের আয়' : 'Bikram'}</p>
              <p className="text-lg font-bold font-mono-num text-slate-900">{formatMoney(bikramProfit, lang)}</p>
            </div>
          </div>
        </div>

        {history.length > 0 && (
          <div className="grid grid-cols-5 gap-2 text-xs">
            {history.map((h) => (
              <div key={h.q} className="p-2 rounded-xl bg-[#FAFAFA] border-2 border-slate-900 text-center">
                <div className="font-mono-num font-bold">Q{h.q}</div>
                <div className="text-[11px] text-slate-700 mt-0.5">{labelMove(h.you)}</div>
                <div className="text-[11px] text-slate-500">{labelMove(h.rival)}</div>
                <div className="font-mono-num font-bold text-emerald-700 mt-0.5">+{formatMoney(h.gain, lang)}</div>
              </div>
            ))}
          </div>
        )}

        {!done ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <button
              onClick={() => playQuarter('cut')}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-red-50 rounded-xl hover:bg-red-100 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-sm text-red-800">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? 'দাম কমান -২০%' : 'Slash Price -20%'}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                {lang === 'bn' ? 'তাৎক্ষণিক ক্রেতা টানুন, কিন্তু প্রতিশোধের ঝুঁকি।' : 'Steal share fast, but risk retaliation.'}
              </p>
            </button>

            <button
              onClick={() => playQuarter('fair')}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-white rounded-xl hover:bg-slate-50 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? 'ন্যায্য দাম রাখুন' : 'Hold Fair Price'}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                {lang === 'bn' ? 'বাজারের স্থিতিশীলতা ও সুস্থ লাভ।' : 'Protect healthy margins & stability.'}
              </p>
            </button>

            <button
              onClick={() => playQuarter('differentiate')}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-sm text-emerald-800">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? 'মান ও সেবা বাড়ান' : 'Quality Differentiation'}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                {lang === 'bn' ? 'দামের বদলে অনন্য মূল্যে ক্রেতা জয়।' : 'Outclass discounts with superior value.'}
              </p>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-sm text-slate-800 leading-relaxed">
              {lang === 'bn'
                ? 'Price War হলো Prisoner’s Dilemma-এর “Mutual Defection” ফাঁদ—যেখানে দুটি প্রতিষ্ঠান একে অপরের মুনাফা খেয়ে ফেলে। আলাদা গুণমানই যুদ্ধ জয়ের প্রকৃত উপায়!'
                : 'Price wars are mutual defection traps where rivals bleed margin together. Differentiation breaks the trap!'}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-3 bg-slate-900 border-2 border-slate-900 border-b-4 text-white text-sm font-bold rounded-xl hover:bg-slate-800 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পরবর্তী: পার্টনারশিপ ও নেটওয়ার্ক' : 'Next: Partnership & Network'}</span>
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

/* -------------------------------------------------------------------------- */
/* 5. PARTNERSHIP & REFERRAL NETWORK EFFECT                                   */
/* -------------------------------------------------------------------------- */
type PartnerMove = 'referral' | 'bundle' | 'poach';

const PartnershipSim: React.FC<{
  lang: Language;
  reputation: number;
  onComplete: (delta: number, rep: number, log: DecisionLogItem) => void;
  onReplay: () => void;
  onNext: () => void;
}> = ({ lang, reputation, onComplete, onReplay, onNext }) => {
  const [quarter, setQuarter] = useState<number>(1);
  const [partnerTrust, setPartnerTrust] = useState<number>(Math.max(45, Math.min(85, reputation)));
  const [networkMult, setNetworkMult] = useState<number>(1.0);
  const [totalGain, setTotalGain] = useState<number>(0);
  const [partnerGain, setPartnerGain] = useState<number>(0);
  const [nadiaBody, setNadiaBody] = useState<BodyLanguageState>('warm_smile');
  const [nadiaMsg, setNadiaMsg] = useState<{ bn: string; en: string }>({
    bn: 'আমাদের দুজনের ক্রেতা একে অপরের পরিপূরক। চলুন যৌথ নেটওয়ার্কে দুজনেই বড় হই!',
    en: 'Our audiences complement each other! Let’s build an alliance and multiply our reach.',
  });
  const [history, setHistory] = useState<{ q: number; move: PartnerMove; mult: number; gain: number }[]>([]);
  const [done, setDone] = useState<boolean>(false);

  const playQuarter = (move: PartnerMove) => {
    let gain = 0;
    let pGain = 0;
    let trustDelta = 0;
    let multDelta = 0;

    if (move === 'referral') {
      gain = Math.round(3600 * networkMult);
      pGain = Math.round(3600 * networkMult);
      trustDelta = 10;
      multDelta = 0.25;
      soundEngine.playTrustHarmony();
      setNadiaBody('warm_smile');
      setNadiaMsg({
        bn: `আপনার পাঠানো রেফারেল গ্রাহকরা দারুণ সন্তুষ্ট! নেটওয়ার্ক গুণিতক এখন ${(networkMult + 0.25).toFixed(2)}x!`,
        en: `Your referrals loved working with us! Our shared multiplier jumped to ${(networkMult + 0.25).toFixed(2)}x!`,
      });
    } else if (move === 'bundle') {
      if (partnerTrust >= 55) {
        gain = Math.round(4700 * networkMult);
        pGain = Math.round(4500 * networkMult);
        trustDelta = 12;
        multDelta = 0.35;
        soundEngine.playTrustHarmony();
        setNadiaBody('confident');
        setNadiaMsg({
          bn: 'যৌথ প্রিমিয়াম বান্ডেল বাজার মাতিয়ে দিয়েছে—বড় করপোরেট অর্ডারও আসছে!',
          en: 'Our co-branded bundle is flying off the shelves—enterprise buyers are signing up!',
        });
      } else {
        gain = 1900;
        pGain = 1800;
        trustDelta = 4;
        multDelta = 0.08;
        soundEngine.playWhisperAlert();
        setNadiaBody('guarded');
        setNadiaMsg({
          bn: 'এখনো পারস্পরিক আস্থা কম থাকায় যৌথ বান্ডেলে পুরো গতি আসেনি। আগে সম্পর্ক গড়ি।',
          en: 'Partner trust isn’t high enough yet for full co-selling—let’s rebuild rapport first.',
        });
      }
    } else {
      gain = 5900;
      pGain = 300;
      trustDelta = -28;
      multDelta = -0.35;
      soundEngine.playBetrayal();
      setNadiaBody('shocked');
      setNadiaMsg({
        bn: 'আপনি গোপনে আমাদের ক্রেতাদের সরাসরি ডেকে নিলেন?! আমাদের যৌথ নেটওয়ার্ক ভেঙে যাচ্ছে!',
        en: 'You secretly poached our shared clients?! Trust is shattered and our alliance is breaking!',
      });
    }

    const nextTrust = Math.max(10, Math.min(100, partnerTrust + trustDelta));
    const nextMult = Number(Math.max(0.7, Math.min(2.4, networkMult + multDelta)).toFixed(2));
    const nextTotal = totalGain + gain;
    const nextPartner = partnerGain + pGain;
    const nextHist = [...history, { q: quarter, move, mult: nextMult, gain }];

    setPartnerTrust(nextTrust);
    setNetworkMult(nextMult);
    setTotalGain(nextTotal);
    setPartnerGain(nextPartner);
    setHistory(nextHist);

    if (quarter >= 5) {
      setDone(true);
      const repDelta = nextTrust >= 75 ? 9 : nextTrust <= 35 ? -8 : 3;
      onComplete(Math.round(nextTotal * 0.4), repDelta, {
        id: `partnership-${Date.now()}`,
        category: 'business',
        title: { bn: 'পার্টনারশিপ ও রেফারেল নেটওয়ার্ক', en: 'Partnership & Referral Network' },
        choice: {
          bn: `নেটওয়ার্ক ${nextMult}x · আস্থা ${nextTrust}%`,
          en: `Network ${nextMult}x · Partner Trust ${nextTrust}%`,
        },
        capitalDelta: Math.round(nextTotal * 0.4),
        reputationDelta: repDelta,
        insight:
          nextMult >= 1.6
            ? {
                bn: 'পারস্পরিক রেফারেল ও যৌথ প্যাকেজ স্বল্পমেয়াদী লোভের চেয়ে অনেক বড় চক্রবৃদ্ধি আয় দিয়েছে।',
                en: 'Reciprocal referrals and co-branded bundles compounded returns far beyond solo poaching.',
              }
            : {
                bn: 'পার্টনারের ক্রেতা ছিনিয়ে নেওয়ায় তাৎক্ষণিক লাভ হলেও নেটওয়ার্ক গুণিতক ধসে পড়েছে।',
                en: 'Poaching partner leads gave a one-time bump while destroying the referral multiplier.',
              },
      });
    } else {
      setQuarter((q) => q + 1);
    }
  };

  const labelMove = (m: PartnerMove) =>
    lang === 'bn'
      ? m === 'referral'
        ? 'রেফারেল'
        : m === 'bundle'
        ? 'যৌথ প্যাকেজ'
        : 'ক্রেতা ছিনতাই'
      : m === 'referral'
      ? 'Referral'
      : m === 'bundle'
      ? 'Joint Bundle'
      : 'Poach Leads';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <HumanCharacter
          characterId="nadia"
          lang={lang}
          bodyLanguage={nadiaBody}
          dialogue={nadiaMsg[lang]}
          memoryTag={lang === 'bn' ? `পার্টনার আস্থা: ${partnerTrust}%` : `Partner Trust: ${partnerTrust}%`}
        />
      </div>

      <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold text-slate-500">
              {lang === 'bn' ? `বিজনেস ০৫ · ত্রৈমাসিক ${quarter}/৫` : `Business 05 · Quarter ${quarter}/5`}
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              {lang === 'bn' ? 'পার্টনারশিপ ও রেফারেল চক্রবৃদ্ধি' : 'Compound Growth via Partner Trust'}
            </h3>
          </div>
          <div className="flex gap-5 text-right">
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'গুণিতক' : 'Multiplier'}</p>
              <p className="text-lg font-bold font-mono-num text-blue-700">{networkMult.toFixed(2)}x</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'আপনার আয়' : 'Your Profit'}</p>
              <p className="text-lg font-bold font-mono-num text-emerald-700">{formatMoney(totalGain, lang)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">{lang === 'bn' ? 'পার্টনার' : 'Partner'}</p>
              <p className="text-lg font-bold font-mono-num text-slate-900">{formatMoney(partnerGain, lang)}</p>
            </div>
          </div>
        </div>

        {/* Live Partner Trust Progress */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-slate-600">
            <span>{lang === 'bn' ? 'পারস্পরিক আস্থা (Partner Trust)' : 'Mutual Alliance Trust'}</span>
            <span className="font-mono-num">{partnerTrust}%</span>
          </div>
          <div className="w-full h-3 bg-slate-100 border border-slate-900 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                partnerTrust >= 70 ? 'bg-emerald-500' : partnerTrust >= 45 ? 'bg-[#FBBF24]' : 'bg-red-600'
              }`}
              style={{ width: `${partnerTrust}%` }}
            />
          </div>
        </div>

        {history.length > 0 && (
          <div className="grid grid-cols-5 gap-2 text-xs">
            {history.map((h) => (
              <div key={h.q} className="p-2 rounded-xl bg-[#FAFAFA] border-2 border-slate-900 text-center">
                <div className="font-mono-num font-bold">Q{h.q}</div>
                <div className="text-[11px] text-slate-700 mt-0.5">{labelMove(h.move)}</div>
                <div className="font-mono-num text-[11px] text-blue-700">{h.mult.toFixed(2)}x</div>
                <div className="font-mono-num font-bold text-emerald-700 mt-0.5">+{formatMoney(h.gain, lang)}</div>
              </div>
            ))}
          </div>
        )}

        {!done ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <button
              onClick={() => playQuarter('referral')}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-sm text-emerald-800">
                <Handshake className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? 'পারস্পরিক রেফারেল' : 'Mutual Referral'}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                {lang === 'bn' ? 'পার্টনারকে ক্রেতা পাঠিয়ে আস্থা ও রিচ বাড়ান।' : 'Send trusted buyers & grow multiplier.'}
              </p>
            </button>

            <button
              onClick={() => playQuarter('bundle')}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-amber-50 rounded-xl hover:bg-amber-100 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
                <Users className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? 'যৌথ প্যাকেজ অফার' : 'Co-Branded Bundle'}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                {lang === 'bn' ? 'উচ্চ আস্থা থাকলে সর্বোচ্চ যৌথ লাভ।' : 'High upside when trust is >= 55%.'}
              </p>
            </button>

            <button
              onClick={() => playQuarter('poach')}
              className="p-4 text-left border-2 border-slate-900 border-b-4 bg-red-50 rounded-xl hover:bg-red-100 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-sm text-red-800">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? 'ক্রেতা ছিনিয়ে নেওয়া' : 'Poach Partner Leads'}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                {lang === 'bn' ? 'একবারের বড় লাভ, কিন্তু পার্টনারশিপ নষ্ট।' : 'One-time windfall at trust collapse.'}
              </p>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 border-2 border-slate-900 rounded-xl text-sm text-slate-800 leading-relaxed">
              {lang === 'bn'
                ? 'সত্যিকারের বিজনেস নেটওয়ার্কে বিশ্বাস হলো একটি গুণিতক (Multiplier)—পার্টনারকে জিতিয়ে দিলে পুরো বাজারের আকারই বড় হয়ে যায়!'
                : 'In business ecosystems, trust is a compounding multiplier—helping partners win expands the entire pie!'}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onNext}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'ইকোসিস্টেম স্যান্ডবক্স চালু করুন' : 'Launch Ecosystem Sandbox'}</span>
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
