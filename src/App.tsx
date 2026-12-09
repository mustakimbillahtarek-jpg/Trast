/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Brain,
  Briefcase,
  CheckCircle2,
  Eye,
  Globe,
  Music,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BusinessModelId,
  DecisionLogItem,
  GameSection,
  Language,
  PlayerProgress,
  PsychDimensionScores,
  PsychModuleId,
} from './types/game';
import { createFreshProgress, formatMoney } from './utils/storage';
import { soundEngine } from './utils/audio';
import { PeopleLab } from './components/PeopleLab';
import { PsychologyLab } from './components/PsychologyLab';
import { BusinessSimulator } from './components/BusinessSimulator';
import { EcosystemSandbox } from './components/EcosystemSandbox';
import { FinalReport } from './components/FinalReport';

const PSYCH_CARDS: {
  id: PsychModuleId;
  num: string;
  title: { bn: string; en: string };
  desc: { bn: string; en: string };
}[] = [
  {
    id: 'loss_aversion',
    num: '01',
    title: { bn: 'ক্ষতির ভয় (Loss Aversion)', en: 'Loss Aversion' },
    desc: {
      bn: 'লাভের আশা বনাম ক্ষতির আতঙ্ক—একই অঙ্ক কীভাবে সিদ্ধান্ত বদলায়।',
      en: 'Identical odds flip choices under Gain vs. Loss framing.',
    },
  },
  {
    id: 'sunk_cost',
    num: '02',
    title: { bn: 'ডুবন্ত মায়া (Sunk Cost)', en: 'Sunk Cost Fallacy' },
    desc: {
      bn: 'অতীতের ডুবন্ত খরচ বাঁচাতে গিয়ে মানুষ কীভাবে আরও ক্ষতি করে।',
      en: 'Walk away cleanly or burn more capital chasing past losses.',
    },
  },
  {
    id: 'confirmation_bias',
    num: '03',
    title: { bn: 'বিশ্বাসের ফাঁদ (Bias)', en: 'Confirmation Bias' },
    desc: {
      bn: 'গোপন অডিট ফাইল ও করিম ভাইয়ের চোখ-মুখ দেখে আসল সত্য যাচাই।',
      en: 'Audit opposing clues and spot hidden red flags before signing.',
    },
  },
  {
    id: 'social_proof',
    num: '04',
    title: { bn: 'ভিড়ের চাপ (Herd Mentality)', en: 'Social Proof & Herd' },
    desc: {
      bn: '“সবাই করছে” — হুজুগে নামবেন নাকি আসল হিসাব যাচাই করবেন?',
      en: 'Test roaring market hype against hard financial fundamentals.',
    },
  },
  {
    id: 'anchoring',
    num: '05',
    title: { bn: 'প্রথম সংখ্যার ফাঁদ (Anchor)', en: 'Anchoring & Framing' },
    desc: {
      bn: 'বিক্রেতার মুখ-হাতের ভঙ্গি পড়ে উচ্চ দামের অ্যাঙ্কর ভেঙে দিন।',
      en: 'Break high price anchors by reading live body-language tells.',
    },
  },
  {
    id: 'iterated_trust',
    num: '06',
    title: { bn: 'বিশ্বাসের কয়েন মেশিন', en: 'The Trust Machine' },
    desc: {
      bn: '৫ স্বভাবের মানুষের সাথে গেম থিওরি ও ভুল বোঝাবুঝির আসল লড়াই।',
      en: 'Play Iterated Prisoner’s Dilemma against 5 distinct strategies.',
    },
  },
];

const BIZ_CARDS: {
  id: BusinessModelId;
  num: string;
  title: { bn: string; en: string };
  desc: { bn: string; en: string };
}[] = [
  {
    id: 'subscription',
    num: '01',
    title: { bn: 'সাবস্ক্রিপশন মডেল', en: 'Subscription (Churn)' },
    desc: {
      bn: 'দাম, মান ও স্বচ্ছ বাতিল নীতির মাধ্যমে দীর্ঘমেয়াদী গ্রাহক ধরে রাখুন।',
      en: 'Keep recurring revenue healthy with fair pricing and low churn.',
    },
  },
  {
    id: 'freemium',
    num: '02',
    title: { bn: 'ফ্রিমিয়াম মডেল', en: 'Freemium Model' },
    desc: {
      bn: 'ফ্রি ভার্সনে ভরসা তৈরি করে গ্রাহককে প্রো ভার্সনে রূপান্তর করুন।',
      en: 'Balance free generosity against conversion without nagging.',
    },
  },
  {
    id: 'volume_vs_margin',
    num: '03',
    title: { bn: 'ভলিউম বনাম এক্সক্লুসিভ', en: 'Volume vs. Exclusive' },
    desc: {
      bn: 'বেশি বিক্রি-কম লাভ নাকি সীমিত ক্রেতা-উচ্চ মান? বাজার সংকট সামলান।',
      en: 'Survive supply shocks by aligning positioning and quality.',
    },
  },
  {
    id: 'price_war',
    num: '04',
    title: { bn: 'দামের যুদ্ধ (Price War)', en: 'Price War' },
    desc: {
      bn: 'প্রতিদ্বন্দ্বীর সাথে দাম কমানোর আত্মঘাতী যুদ্ধ নাকি গুণমানের জয়?',
      en: 'Escape mutual margin collapse by differentiating on value.',
    },
  },
  {
    id: 'partnership',
    num: '05',
    title: { bn: 'পার্টনারশিপ ও নেটওয়ার্ক', en: 'Partnership & Network' },
    desc: {
      bn: 'যৌথ রেফারেল ও প্রিমিয়াম বান্ডেলে আস্থার গুণিতক বাড়ান।',
      en: 'Grow referral multipliers through mutual partner trust.',
    },
  },
];

export default function App() {
  const [lang, setLang] = useState<Language>('bn');
  const [section, setSection] = useState<GameSection>('home');
  const [activePsych, setActivePsych] = useState<PsychModuleId>('loss_aversion');
  const [activeBiz, setActiveBiz] = useState<BusinessModelId>('subscription');
  const [progress, setProgress] = useState<PlayerProgress>(() => createFreshProgress());
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    soundEngine.setMuted(progress.soundMuted);
  }, [progress.soundMuted]);

  const navigate = (target: GameSection) => {
    soundEngine.playClick();
    setSection(target);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPsych = (id: PsychModuleId) => {
    setActivePsych(id);
    navigate('psychology');
  };

  const openBiz = (id: BusinessModelId) => {
    setActiveBiz(id);
    navigate('business');
  };

  const switchLang = (next: Language) => {
    soundEngine.playClick();
    setLang(next);
    document.documentElement.lang = next;
  };

  const toggleMute = () => {
    setProgress((prev) => {
      const nextMuted = !prev.soundMuted;
      soundEngine.setMuted(nextMuted);
      if (!nextMuted) soundEngine.playClick();
      return { ...prev, soundMuted: nextMuted };
    });
  };

  const toggleAmbient = () => {
    setProgress((prev) => {
      const nextAmbient = !prev.ambientEnabled;
      soundEngine.setAmbient(nextAmbient);
      soundEngine.playClick();
      return { ...prev, ambientEnabled: nextAmbient };
    });
  };

  const handleRecordPsych = (payload: {
    moduleId: string;
    capitalDelta: number;
    reputationDelta: number;
    psychUpdate: Partial<PsychDimensionScores>;
    logItem: DecisionLogItem;
    memoryUpdate?: Record<string, 'trusted' | 'betrayed' | 'forgiven' | 'cautious'>;
  }) => {
    setProgress((prev) => {
      const completedPsychIds = prev.completedPsychIds.includes(payload.moduleId)
        ? prev.completedPsychIds
        : [...prev.completedPsychIds, payload.moduleId];

      return {
        ...prev,
        capital: prev.capital + payload.capitalDelta,
        reputation: Math.max(0, Math.min(100, prev.reputation + payload.reputationDelta)),
        completedPsychIds,
        psychScores: {
          ...prev.psychScores,
          ...payload.psychUpdate,
        },
        decisionLog: [payload.logItem, ...prev.decisionLog].slice(0, 20),
        characterMemories: {
          ...prev.characterMemories,
          ...(payload.memoryUpdate ?? {}),
        },
      };
    });
  };

  const handleRecordBusiness = (payload: {
    moduleId: string;
    capitalDelta: number;
    reputationDelta: number;
    logItem: DecisionLogItem;
  }) => {
    setProgress((prev) => {
      const completedBusinessIds = prev.completedBusinessIds.includes(payload.moduleId)
        ? prev.completedBusinessIds
        : [...prev.completedBusinessIds, payload.moduleId];

      return {
        ...prev,
        capital: prev.capital + payload.capitalDelta,
        reputation: Math.max(0, Math.min(100, prev.reputation + payload.reputationDelta)),
        completedBusinessIds,
        decisionLog: [payload.logItem, ...prev.decisionLog].slice(0, 20),
      };
    });
  };

  const handleRewardPeopleRead = (reputationDelta: number) => {
    setProgress((prev) => ({
      ...prev,
      reputation: Math.max(0, Math.min(100, prev.reputation + reputationDelta)),
    }));
  };

  const handleResetAll = () => {
    soundEngine.playClick();
    setProgress(createFreshProgress());
    setActivePsych('loss_aversion');
    setActiveBiz('subscription');
    setSection('home');
  };

  const navItems: { id: GameSection; label: { bn: string; en: string } }[] = [
    { id: 'home', label: { bn: 'হোম মেনু', en: 'Home' } },
    { id: 'people', label: { bn: 'মানুষ চিনুন', en: 'People' } },
    { id: 'psychology', label: { bn: 'সাইকোলজি', en: 'Psychology' } },
    { id: 'business', label: { bn: 'বিজনেস', en: 'Business' } },
    { id: 'ecosystem', label: { bn: 'ইকোসিস্টেম', en: 'Ecosystem' } },
    { id: 'report', label: { bn: 'রিপোর্ট', en: 'Report' } },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#0F172A]">
      {/* Clean Top Bar with Instant Bangla | English Switch */}
      <header className="bg-white border-b-2 border-slate-900 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('home')}
            className="text-lg sm:text-xl font-bold font-display tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
          >
            <span className="inline-block w-3.5 h-3.5 rounded-full bg-[#FBBF24] border-2 border-slate-900" />
            <span>{lang === 'bn' ? 'বিশ্বাসের বিবর্তন' : 'The Evolution of Trust'}</span>
          </button>

          <nav className="hidden lg:flex items-center gap-3 text-sm font-bold text-slate-600">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`whitespace-nowrap shrink-0 px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  section === item.id
                    ? 'bg-slate-900 text-white'
                    : 'hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.label[lang]}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Instant Bangla / English Language Toggle */}
            <div
              role="group"
              aria-label="Language switch"
              className="flex items-center p-0.5 bg-slate-100 border-2 border-slate-900 rounded-xl"
            >
              <button
                onClick={() => switchLang('bn')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'bn' ? 'bg-[#FBBF24] text-slate-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
              <button
                onClick={() => switchLang('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'en' ? 'bg-[#FBBF24] text-slate-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
            </div>

            <button
              onClick={() => setMobileNavOpen((o) => !o)}
              className="lg:hidden px-3 py-1.5 text-xs font-bold text-slate-900 border-2 border-slate-900 rounded-xl bg-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'bn' ? 'মেনু' : 'Menu'}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="lg:hidden border-t-2 border-slate-900 bg-white px-4 py-3 flex flex-wrap gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg border-2 border-slate-900 cursor-pointer ${
                  section === item.id ? 'bg-slate-900 text-white' : 'text-slate-900 bg-[#FAFAFA]'
                }`}
              >
                {item.label[lang]}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Live Stats & Audio Toolbar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-3 text-slate-700 font-medium">
            <span>
              {lang === 'bn' ? 'মূলধন:' : 'Capital:'}{' '}
              <strong className="font-mono-num text-emerald-700">{formatMoney(progress.capital, lang)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {lang === 'bn' ? 'সুনাম:' : 'Reputation:'}{' '}
              <strong className="font-mono-num text-slate-900">{progress.reputation}/100</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline text-xs font-mono-num text-slate-500">
              {lang === 'bn'
                ? `সম্পন্ন: সাইকোলজি ${progress.completedPsychIds.length}/৬ · বিজনেস ${progress.completedBusinessIds.length}/৫`
                : `Done: Psych ${progress.completedPsychIds.length}/6 · Biz ${progress.completedBusinessIds.length}/5`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={toggleAmbient}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 border-slate-900 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                progress.ambientEnabled && !progress.soundMuted
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'আবহশব্দ' : 'Ambient'}</span>
            </button>

            <button
              onClick={toggleMute}
              aria-label={progress.soundMuted ? 'Unmute' : 'Mute'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 border-slate-900 bg-white text-slate-800 hover:bg-slate-50 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {progress.soundMuted ? <VolumeX className="w-3.5 h-3.5 text-red-600" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{progress.soundMuted ? (lang === 'bn' ? 'মিউট' : 'Muted') : lang === 'bn' ? 'শব্দ' : 'SFX'}</span>
            </button>

            <button
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border-2 border-slate-900 bg-white text-slate-700 hover:text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'bn' ? 'রিসেট' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Screen View Router */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {section === 'home' && (
          <div className="space-y-10">
            {/* Clean Home Title & Mode Entry Card (Zero Clutter) */}
            <section className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-10 shadow-[6px_6px_0px_#0F172A] text-center space-y-5">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                {lang === 'bn'
                  ? 'গেম থিওরি · মানব মনস্তত্ত্ব · বাস্তব ব্যবসা'
                  : 'Game Theory · Behavioral Psychology · Real Business'}
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 leading-tight font-display max-w-3xl mx-auto">
                {lang === 'bn'
                  ? 'মানুষ চিনুন, সিদ্ধান্ত নিন — বিশ্বাস ও ব্যবসার খেলায় জিতুন।'
                  : 'Read People, Make Calls — Master Trust & Business Strategy.'}
              </h1>
              <p className="text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
                {lang === 'bn'
                  ? 'নিচের মেনু থেকে যেকোনো স্ক্রিন বা চ্যালেঞ্জ বেছে নিন। প্রতিটি চ্যালেঞ্জের জন্য আলাদা খেলার স্ক্রিন রয়েছে।'
                  : 'Choose any mode or individual challenge card below. Every module opens in its own focused playable screen.'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <button
                  onClick={() => openPsych('loss_aversion')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm sm:text-base font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <span>{lang === 'bn' ? 'খেলা শুরু করুন (দৃশ্য ০১)' : 'Start Playing (Scene 01)'}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => navigate('people')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'বডি ল্যাঙ্গুয়েজ ল্যাব' : 'Body Language Lab'}</span>
                </button>
              </div>
            </section>

            {/* Menu Section 1: Core Tools & Labs */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-slate-200 pb-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {lang === 'bn' ? 'মূল অভিজ্ঞতা ও সিমুলেশন' : 'Core Modes & Simulations'}
                </h2>
                <span className="text-xs font-bold text-slate-500 font-mono-num">
                  {lang === 'bn' ? '৩টি স্ক্রিন' : '3 Screens'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => navigate('people')}
                  className="p-5 text-left bg-white border-2 border-slate-900 border-b-4 rounded-2xl hover:bg-amber-50/60 active:translate-y-0.5 transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between text-slate-900">
                    <Eye className="w-5 h-5" />
                    <span className="text-xs font-mono-num font-bold text-slate-500">LAB</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {lang === 'bn' ? 'মানুষ চেনা ও বডি ল্যাঙ্গুয়েজ' : 'People & Body Language'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'bn'
                      ? '১৩টি চরিত্রের চোখের চাহনি ও হাতের ভঙ্গি পর্যবেক্ষণ করুন এবং ৫ রাউন্ডের কুইজ খেলুন।'
                      : 'Inspect all 13 characters across 10 expressions & play the 5-round Tell Quiz.'}
                  </p>
                </button>

                <button
                  onClick={() => navigate('ecosystem')}
                  className="p-5 text-left bg-white border-2 border-slate-900 border-b-4 rounded-2xl hover:bg-amber-50/60 active:translate-y-0.5 transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between text-slate-900">
                    <Globe className="w-5 h-5" />
                    <span className="text-xs font-mono-num font-bold text-slate-500">SANDBOX</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {lang === 'bn' ? 'ইকোসিস্টেম স্যান্ডবক্স' : 'Ecosystem Sandbox'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'bn'
                      ? '২৪ এজেন্টের টুর্নামেন্টে ভুল বোঝাবুঝি ও লোভের নিয়ম বদলে দেখুন কারা টিকে থাকে।'
                      : 'Tune noise, payoffs, and memory in a 24-agent evolutionary tournament.'}
                  </p>
                </button>

                <button
                  onClick={() => navigate('report')}
                  className="p-5 text-left bg-white border-2 border-slate-900 border-b-4 rounded-2xl hover:bg-amber-50/60 active:translate-y-0.5 transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between text-slate-900">
                    <BarChart3 className="w-5 h-5" />
                    <span className="text-xs font-mono-num font-bold text-slate-500">REPORT</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {lang === 'bn' ? 'চূড়ান্ত রিপোর্ট ও প্রোফাইল' : 'Final Report & Profile'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'bn'
                      ? 'আপনার ৬টি মনস্তাত্ত্বিক সূচক, সিদ্ধান্তের খতিয়ান ও PNG রিপোর্ট কার্ড দেখুন।'
                      : 'Review your 6 psychology scores, decision ledger, and PNG report card.'}
                  </p>
                </button>
              </div>
            </section>

            {/* Menu Section 2: 6 Psychology Challenge Screens */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-slate-900" />
                  <h2 className="text-lg font-bold text-slate-900">
                    {lang === 'bn' ? 'সাইকোলজি চ্যালেঞ্জ (৬টি আলাদা স্ক্রিন)' : 'Psychology Challenges (6 Screens)'}
                  </h2>
                </div>
                <span className="text-xs font-bold text-slate-500 font-mono-num">
                  {progress.completedPsychIds.length}/6
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PSYCH_CARDS.map((card) => {
                  const done = progress.completedPsychIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      onClick={() => openPsych(card.id)}
                      className={`p-5 text-left border-2 border-slate-900 border-b-4 rounded-2xl transition-all active:translate-y-0.5 cursor-pointer space-y-2 ${
                        done ? 'bg-emerald-50/70 hover:bg-emerald-100/70' : 'bg-white hover:bg-amber-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="font-mono-num text-slate-500">
                          {lang === 'bn' ? `চ্যালেঞ্জ ${card.num}` : `Challenge ${card.num}`}
                        </span>
                        {done && (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{lang === 'bn' ? 'সম্পন্ন' : 'Done'}</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{card.title[lang]}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{card.desc[lang]}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Menu Section 3: 5 Business Model Screens */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-slate-900" />
                  <h2 className="text-lg font-bold text-slate-900">
                    {lang === 'bn' ? 'বিজনেস মডেল মিনি-গেম (৫টি আলাদা স্ক্রিন)' : 'Business Models (5 Screens)'}
                  </h2>
                </div>
                <span className="text-xs font-bold text-slate-500 font-mono-num">
                  {progress.completedBusinessIds.length}/5
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {BIZ_CARDS.map((card) => {
                  const done = progress.completedBusinessIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      onClick={() => openBiz(card.id)}
                      className={`p-5 text-left border-2 border-slate-900 border-b-4 rounded-2xl transition-all active:translate-y-0.5 cursor-pointer space-y-2 ${
                        done ? 'bg-emerald-50/70 hover:bg-emerald-100/70' : 'bg-white hover:bg-amber-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="font-mono-num text-slate-500">
                          {lang === 'bn' ? `মডেল ${card.num}` : `Model ${card.num}`}
                        </span>
                        {done && (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{lang === 'bn' ? 'সম্পন্ন' : 'Done'}</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{card.title[lang]}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{card.desc[lang]}</p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {section === 'people' && (
          <PeopleLab
            lang={lang}
            onBackHome={() => navigate('home')}
            onRewardRead={handleRewardPeopleRead}
            onStartPsych={() => openPsych('loss_aversion')}
          />
        )}

        {section === 'psychology' && (
          <PsychologyLab
            lang={lang}
            activeModule={activePsych}
            progress={progress}
            onSelectModule={(id) => {
              setActivePsych(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackHome={() => navigate('home')}
            onRecordOutcome={handleRecordPsych}
            onGoToBusiness={() => openBiz('subscription')}
          />
        )}

        {section === 'business' && (
          <BusinessSimulator
            lang={lang}
            activeModel={activeBiz}
            progress={progress}
            onSelectModel={(id) => {
              setActiveBiz(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackHome={() => navigate('home')}
            onRecordBusiness={handleRecordBusiness}
            onGoToEcosystem={() => navigate('ecosystem')}
          />
        )}

        {section === 'ecosystem' && (
          <EcosystemSandbox
            lang={lang}
            onBackHome={() => navigate('home')}
            onGoToReport={() => navigate('report')}
          />
        )}

        {section === 'report' && (
          <FinalReport
            lang={lang}
            progress={progress}
            onBackHome={() => navigate('home')}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      <footer className="border-t-2 border-slate-900 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-slate-600">
          <span>
            {lang === 'bn'
              ? 'বিশ্বাসের বিবর্তন · গেম থিওরি ও মানব মনস্তত্ত্বের ইন্টার‌্যাক্টিভ অভিজ্ঞতা'
              : 'The Evolution of Trust · Interactive Game Theory & Behavioral Economics'}
          </span>
          <span>
            {lang === 'bn'
              ? 'সব স্ক্রিন আলাদা · তাৎক্ষণিক বাংলা/English সুইচ'
              : 'Multi-Screen Experience · Instant Bangla/English Switch'}
          </span>
        </div>
      </footer>
    </div>
  );
}
