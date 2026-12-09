import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { BodyLanguageState, CharacterId, Language } from '../types/game';
import { BODY_LANGUAGE_CUES, HumanCharacter, PEEPS } from './HumanCharacter';
import { soundEngine } from '../utils/audio';

interface PeopleLabProps {
  lang: Language;
  onBackHome: () => void;
  onRewardRead: (reputationDelta: number) => void;
  onStartPsych: () => void;
}

const ALL_CHARACTERS: CharacterId[] = [
  'ayan',
  'mira',
  'sabbir',
  'raihan',
  'tania',
  'tarek',
  'nadia',
  'karim',
  'rahman',
  'rashed',
  'hasan',
  'farhana',
  'bikram',
];

const BODY_STATES: { state: BodyLanguageState; label: { bn: string; en: string } }[] = [
  { state: 'calm', label: { bn: 'শান্ত ও স্থির', en: 'Calm' } },
  { state: 'warm_smile', label: { bn: 'উষ্ণ হাসি', en: 'Warm Smile' } },
  { state: 'confident', label: { bn: 'আত্মবিশ্বাসী', en: 'Confident' } },
  { state: 'scratch_head', label: { bn: 'মাথা চুলকানো', en: 'Scratch Head' } },
  { state: 'rub_hands', label: { bn: 'হাত কচলানো', en: 'Rub Hands' } },
  { state: 'fidget_fingers', label: { bn: 'আঙুল মোচড়ানো', en: 'Fidget Fingers' } },
  { state: 'avert_eyes', label: { bn: 'চোখ সরানো', en: 'Avert Eyes' } },
  { state: 'furrow_brow', label: { bn: 'ভ্রু কুঁচকানো', en: 'Furrow Brow' } },
  { state: 'guarded', label: { bn: 'হাত গুটিয়ে রাখা', en: 'Guarded' } },
  { state: 'shocked', label: { bn: 'চমকে যাওয়া', en: 'Shocked' } },
];

type IntentOption = 'sincere' | 'scheming' | 'pressured' | 'guarded';

interface TellScenario {
  characterId: CharacterId;
  cue: BodyLanguageState;
  dialogue: { bn: string; en: string };
  correct: IntentOption;
  explanation: { bn: string; en: string };
}

const TELL_SCENARIOS: TellScenario[] = [
  {
    characterId: 'karim',
    cue: 'avert_eyes',
    dialogue: {
      bn: '“অগ্রিম চেকটা আজই দিয়ে দিন—আমাদের সব হিসাবপত্র একদম পরিষ্কার!”',
      en: '“Hand over the advance check today—our books are 100% spotless!”',
    },
    correct: 'scheming',
    explanation: {
      bn: 'মুখের কথা মিষ্টি হলেও চোখ সরিয়ে নেওয়া (Avert Eyes) তথ্য লুকানোর স্পষ্ট লক্ষণ।',
      en: 'Smooth words paired with averting eyes signal concealed facts.',
    },
  },
  {
    characterId: 'nadia',
    cue: 'fidget_fingers',
    dialogue: {
      bn: '“আর মাত্র একটা মাস টাকা ঢাললেই প্রজেক্টটা নিশ্চিত ঘুরে দাঁড়াবে...”',
      en: '“Just one more month of cash and the project will definitely recover...”',
    },
    correct: 'pressured',
    explanation: {
      bn: 'আঙুল মোচড়ানো (Fidget Fingers) ভেতরের অস্থিরতা ও লোকসানের ভয় প্রকাশ করছে।',
      en: 'Fidgeting fingers expose internal anxiety and fear of loss.',
    },
  },
  {
    characterId: 'sabbir',
    cue: 'rub_hands',
    dialogue: {
      bn: '“আপনি শুধু বিশ্বাস করে কয়েন দিন, লাভ দুজনে ভাগ করে নেব!”',
      en: '“Just put your coin in and trust me—we’ll share the profits!”',
    },
    correct: 'scheming',
    explanation: {
      bn: 'হাত কচলানো (Rubbing Hands) অতিরিক্ত বা একতরফা লাভ তোলার গোপন মতলব বোঝায়।',
      en: 'Rubbing hands together betrays eagerness to exploit your move.',
    },
  },
  {
    characterId: 'raihan',
    cue: 'guarded',
    dialogue: {
      bn: '“দেখা যাক আপনি কতটা কথার দাম রাখেন, তারপর আমার সিদ্ধান্ত।”',
      en: '“Let’s see if you keep your word before I decide.”',
    },
    correct: 'guarded',
    explanation: {
      bn: 'বুক জড়িয়ে হাত বাঁধা (Guarded) মানে তিনি সতর্ক প্রতিরক্ষামূলক অবস্থানে আছেন।',
      en: 'Crossed arms indicate a skeptical, defensive stance.',
    },
  },
  {
    characterId: 'mira',
    cue: 'warm_smile',
    dialogue: {
      bn: '“আগের ছোট ভুলটা ভুলে যান, চলুন দুজনে মিলে আবার সহযোগিতা করি।”',
      en: '“Forget that minor slip earlier—let’s cooperate cleanly again.”',
    },
    correct: 'sincere',
    explanation: {
      bn: 'উষ্ণ হাসি ও খোলা ভঙ্গি (Warm Smile) আন্তরিক সহযোগিতার সংকেত।',
      en: 'Open arms and a warm smile reflect genuine willingness to cooperate.',
    },
  },
];

export const PeopleLab: React.FC<PeopleLabProps> = ({
  lang,
  onBackHome,
  onRewardRead,
  onStartPsych,
}) => {
  const [mode, setMode] = useState<'observe' | 'quiz'>('observe');
  const [charId, setCharId] = useState<CharacterId>('ayan');
  const [cue, setCue] = useState<BodyLanguageState>('scratch_head');

  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [picked, setPicked] = useState<IntentOption | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [quizDone, setQuizDone] = useState<boolean>(false);

  const scenario = TELL_SCENARIOS[quizIdx];

  const handleGuess = (choice: IntentOption) => {
    if (picked) return;
    setPicked(choice);
    if (choice === scenario.correct) {
      soundEngine.playTrustHarmony();
      setCorrectCount((c) => c + 1);
      onRewardRead(2);
    } else {
      soundEngine.playWhisperAlert();
    }
  };

  const nextQuiz = () => {
    soundEngine.playClick();
    if (quizIdx < TELL_SCENARIOS.length - 1) {
      setQuizIdx((i) => i + 1);
      setPicked(null);
    } else {
      setQuizDone(true);
    }
  };

  const restartQuiz = () => {
    soundEngine.playClick();
    setQuizIdx(0);
    setPicked(null);
    setCorrectCount(0);
    setQuizDone(false);
  };

  const intentButtons: { id: IntentOption; label: { bn: string; en: string } }[] = [
    { id: 'sincere', label: { bn: 'আন্তরিক ও সহযোগী', en: 'Sincere & Cooperative' } },
    { id: 'scheming', label: { bn: 'গোপন লোভ / ফাঁকি দেওয়ার ধান্দা', en: 'Scheming / Hiding Intent' } },
    { id: 'pressured', label: { bn: 'চাপে বা লোকসানের ভয়ে অস্থির', en: 'Anxious / Pressured' } },
    { id: 'guarded', label: { bn: 'সতর্ক ও প্রতিরক্ষামূলক', en: 'Guarded / Skeptical' } },
  ];

  return (
    <div className="space-y-6">
      {/* Top Bar with Back to Home */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-900 pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClick();
              onBackHome();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-xs font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'bn' ? 'হোমে ফিরুন' : 'Back to Home'}</span>
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {lang === 'bn' ? 'মানুষ চেনা · বডি ল্যাঙ্গুয়েজ ল্যাব' : 'Behavioral Lab · People & Tells'}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {lang === 'bn' ? 'অভিব্যক্তি ও সংলাপ বিশ্লেষণ করুন' : 'Observe Characters & Read Micro-Expressions'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 p-1 bg-slate-100 border-2 border-slate-900 rounded-xl">
          <button
            onClick={() => {
              soundEngine.playClick();
              setMode('observe');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
              mode === 'observe' ? 'bg-[#FBBF24] text-slate-900' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'পর্যবেক্ষণ ল্যাব' : 'Observe Lab'}</span>
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              setMode('quiz');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
              mode === 'quiz' ? 'bg-[#FBBF24] text-slate-900' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'মানুষ চেনার কুইজ' : 'Read-the-Tell Quiz'}</span>
          </button>
        </div>
      </div>

      {mode === 'observe' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <HumanCharacter
              characterId={charId}
              bodyLanguage={cue}
              lang={lang}
              dialogue={
                lang === 'bn'
                  ? `“${PEEPS[charId].name.bn} — ${BODY_LANGUAGE_CUES[cue].bn}”`
                  : `“${PEEPS[charId].name.en} — ${BODY_LANGUAGE_CUES[cue].en}”`
              }
            />
          </div>

          <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2.5">
                {lang === 'bn' ? '১. চরিত্র নির্বাচন করুন (১৩ জন)' : '1. Select Character (13 Profiles)'}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ALL_CHARACTERS.map((id) => (
                  <button
                    key={id}
                    onClick={() => {
                      soundEngine.playClick();
                      setCharId(id);
                    }}
                    className={`px-3 py-2 text-left text-xs font-bold rounded-xl border-2 border-slate-900 transition-all cursor-pointer truncate ${
                      charId === id
                        ? 'bg-slate-900 text-white shadow-[2px_2px_0px_#FBBF24]'
                        : 'bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {PEEPS[id].name[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2.5">
                {lang === 'bn' ? '২. বডি ল্যাঙ্গুয়েজ পরীক্ষা করুন (১০টি ভঙ্গি)' : '2. Test Micro-Expressions (10 States)'}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {BODY_STATES.map((b) => (
                  <button
                    key={b.state}
                    onClick={() => {
                      soundEngine.playClick();
                      setCue(b.state);
                    }}
                    className={`px-2.5 py-2 text-xs font-bold rounded-xl border-2 border-slate-900 transition-all cursor-pointer ${
                      cue === b.state
                        ? 'bg-[#FBBF24] text-slate-900 shadow-[2px_2px_0px_#0F172A]'
                        : 'bg-[#FAFAFA] text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {b.label[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setMode('quiz');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'মানুষ চেনার কুইজ খেলুন' : 'Play Read-the-Tell Quiz'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <HumanCharacter
              characterId={scenario.characterId}
              bodyLanguage={scenario.cue}
              lang={lang}
              dialogue={scenario.dialogue[lang]}
            />
          </div>

          <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-5">
            {!quizDone ? (
              <>
                <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3">
                  <div>
                    <p className="text-xs font-bold text-slate-500">
                      {lang === 'bn'
                        ? `দৃশ্য ${quizIdx + 1}/${TELL_SCENARIOS.length} · কুইজ`
                        : `Scenario ${quizIdx + 1}/${TELL_SCENARIOS.length} · Quiz`}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">
                      {lang === 'bn'
                        ? 'তাঁর চোখ, হাত ও মুখের ভঙ্গি দেখে আসল উদ্দেশ্য চিনুন!'
                        : 'Read Their Eyes & Hands — What Is Their True Intent?'}
                    </h3>
                  </div>
                  <div className="font-mono-num text-sm font-bold text-emerald-700">
                    {correctCount}/{TELL_SCENARIOS.length}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {intentButtons.map((opt) => {
                    const isPicked = picked === opt.id;
                    const isRight = opt.id === scenario.correct;
                    return (
                      <button
                        key={opt.id}
                        disabled={Boolean(picked)}
                        onClick={() => handleGuess(opt.id)}
                        className={`p-4 text-left rounded-xl border-2 border-slate-900 transition-all text-sm font-bold ${
                          picked
                            ? isRight
                              ? 'bg-emerald-100 text-emerald-900'
                              : isPicked
                              ? 'bg-red-100 text-red-900'
                              : 'bg-slate-50 text-slate-400 border-slate-300'
                            : 'bg-white border-b-4 hover:bg-amber-50 active:translate-y-0.5 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span>{opt.label[lang]}</span>
                          {picked && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                          {picked && isPicked && !isRight && <XCircle className="w-4 h-4 text-red-700 shrink-0" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <div className="space-y-4">
                    <div className="p-4 bg-[#FAFAFA] border-2 border-slate-900 rounded-xl text-sm text-slate-800 leading-relaxed">
                      {scenario.explanation[lang]}
                    </div>
                    <button
                      onClick={nextQuiz}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
                    >
                      <span>
                        {quizIdx < TELL_SCENARIOS.length - 1
                          ? lang === 'bn'
                            ? 'পরবর্তী মানুষ'
                            : 'Next Person'
                          : lang === 'bn'
                          ? 'কুইজের ফলাফল দেখুন'
                          : 'View Quiz Result'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-5">
                <h3 className="text-xl font-bold text-slate-900">
                  {lang === 'bn'
                    ? `কুইজ সম্পন্ন! আপনার স্কোর: ${correctCount}/${TELL_SCENARIOS.length}`
                    : `Quiz Complete! Score: ${correctCount}/${TELL_SCENARIOS.length}`}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {lang === 'bn'
                    ? 'প্রতিটি সঠিক পর্যবেক্ষণে +২ সুনাম যুক্ত হয়েছে। এবার আসল সাইকোলজি চ্যালেঞ্জগুলোতে এই দক্ষতা কাজে লাগান!'
                    : 'Every accurate read earned +2 Reputation. Now put this observation skill to work in real psychological challenges!'}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={restartQuiz}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{lang === 'bn' ? 'আবার খেলুন' : 'Play Again'}</span>
                  </button>
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onStartPsych();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
                  >
                    <span>{lang === 'bn' ? 'সাইকোলজি চ্যালেঞ্জে যান' : 'Go to Psychology Challenges'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
