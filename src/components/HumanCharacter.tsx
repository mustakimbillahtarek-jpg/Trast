import React from 'react';
import { BodyLanguageState, CharacterId, Language } from '../types/game';

interface PeepStyle {
  name: { bn: string; en: string };
  role: { bn: string; en: string };
  bodyColor: string;
  accentColor: string;
  prop: 'none' | 'cat_ears' | 'halo' | 'cap' | 'horns' | 'detective' | 'glasses' | 'bow' | 'crown';
}

export const PEEPS: Record<CharacterId | 'player', PeepStyle> = {
  player: {
    name: { bn: 'আপনি', en: 'YOU' },
    role: { bn: 'খেলোয়াড়', en: 'Player' },
    bodyColor: '#F8FAFC',
    accentColor: '#18181B',
    prop: 'none',
  },
  tarek: {
    name: { bn: 'তারেক সাহেব', en: 'Tarek' },
    role: { bn: 'পাইকারি ব্যবসায়ী', en: 'Wholesale Merchant' },
    bodyColor: '#FDE68A',
    accentColor: '#B45309',
    prop: 'glasses',
  },
  nadia: {
    name: { bn: 'নাদিয়া', en: 'Nadia' },
    role: { bn: 'সহ-প্রতিষ্ঠাতা', en: 'Co-Founder' },
    bodyColor: '#A7F3D0',
    accentColor: '#047857',
    prop: 'bow',
  },
  karim: {
    name: { bn: 'করিম ভাই', en: 'Karim' },
    role: { bn: 'সরবরাহকারী', en: 'Supplier' },
    bodyColor: '#CBD5E1',
    accentColor: '#334155',
    prop: 'cap',
  },
  rahman: {
    name: { bn: 'ড. রহমান', en: 'Dr. Rahman' },
    role: { bn: 'বাজার বিশ্লেষক', en: 'Market Analyst' },
    bodyColor: '#BFDBFE',
    accentColor: '#1D4ED8',
    prop: 'glasses',
  },
  rashed: {
    name: { bn: 'রাশেদ চৌধুরী', en: 'Rashed' },
    role: { bn: 'কর্পোরেট ডিল ব্রোকার', en: 'Deal Broker' },
    bodyColor: '#E2E8F0',
    accentColor: '#0F172A',
    prop: 'crown',
  },
  ayan: {
    name: { bn: 'কপি-ক্যাট · আয়ান', en: 'Copycat · Ayan' },
    role: { bn: 'আপনার শেষ চাল নকল করে', en: 'Mirrors your last move' },
    bodyColor: '#60A5FA',
    accentColor: '#1D4ED8',
    prop: 'cat_ears',
  },
  mira: {
    name: { bn: 'সহজ-সরল · মীরা', en: 'Copykitten · Mira' },
    role: { bn: 'সহজ-সরল ও ক্ষমাশীল', en: 'Simple & Forgiving' },
    bodyColor: '#F472B6',
    accentColor: '#BE185D',
    prop: 'halo',
  },
  sabbir: {
    name: { bn: 'প্রতারক · সাব্বির', en: 'Cheater · Sabbir' },
    role: { bn: 'সুযোগ পেলেই ঠকায়', en: 'Always Cheats' },
    bodyColor: '#475569',
    accentColor: '#0F172A',
    prop: 'cap',
  },
  raihan: {
    name: { bn: 'অভিমানী · রায়হান', en: 'Grudger · Raihan' },
    role: { bn: 'একবার ঠকলে আজীবন শত্রু', en: 'Holds permanent grudge' },
    bodyColor: '#FBBF24',
    accentColor: '#B45309',
    prop: 'horns',
  },
  tania: {
    name: { bn: 'ডিটেকটিভ · তানিয়া', en: 'Detective · Tania' },
    role: { bn: 'পরীক্ষা করে; দুর্বলতা পেলে শোষণ', en: 'Probes C-D-C-C & adapts' },
    bodyColor: '#2DD4BF',
    accentColor: '#0F766E',
    prop: 'detective',
  },
  hasan: {
    name: { bn: 'হাসান', en: 'Hasan' },
    role: { bn: 'ফ্রি ব্যবহারকারী', en: 'Freemium User' },
    bodyColor: '#93C5FD',
    accentColor: '#1E40AF',
    prop: 'none',
  },
  farhana: {
    name: { bn: 'ফারহানা', en: 'Farhana' },
    role: { bn: 'প্রিমিয়াম ক্রেতা', en: 'Luxury Buyer' },
    bodyColor: '#DDD6FE',
    accentColor: '#5B21B6',
    prop: 'crown',
  },
  bikram: {
    name: { bn: 'বিক্রম সেন', en: 'Bikram' },
    role: { bn: 'প্রতিদ্বন্দ্বী ব্যবসা', en: 'Market Rival' },
    bodyColor: '#FCA5A5',
    accentColor: '#B91C1C',
    prop: 'glasses',
  },
};

export const BODY_LANGUAGE_CUES: Record<BodyLanguageState, { bn: string; en: string }> = {
  calm: {
    bn: 'শান্ত ও স্থির দৃষ্টি — মনোযোগ দিয়ে দেখছেন।',
    en: 'Calm posture & steady gaze — watching carefully.',
  },
  confident: {
    bn: 'সোজা ভঙ্গি ও দৃঢ় চোখ — আত্মবিশ্বাসী!',
    en: 'Upright stance & direct eyes — confident!',
  },
  scratch_head: {
    bn: 'মাথা চুলকাচ্ছেন — ভেতরে ভেতরে দ্বিধা বা চাপ অনুভব করছেন।',
    en: 'Scratching head — feeling internal hesitation or pressure.',
  },
  rub_hands: {
    bn: 'হাত কচলাচ্ছেন — বাড়তি বা গোপন সুযোগের লোভে আছেন!',
    en: 'Rubbing hands together — scheming for extra gain!',
  },
  fidget_fingers: {
    bn: 'আঙুল মোচড়াচ্ছেন — লোকসানের ভয়ে অস্থির হয়ে পড়েছেন।',
    en: 'Fidgeting fingers — nervous about losing out.',
  },
  avert_eyes: {
    bn: 'চোখ সরিয়ে নিচ্ছেন — কিছু একটা লুকাচ্ছেন!',
    en: 'Averting eyes — hiding something behind the smile!',
  },
  furrow_brow: {
    bn: 'ভ্রু কুঁচকে তাকিয়ে আছেন — সন্দেহ ও সতর্কতার ইঙ্গিত।',
    en: 'Furrowed brows — deep skepticism & caution.',
  },
  warm_smile: {
    bn: 'উষ্ণ হাসি ও খোলা হাত — আন্তরিক সহযোগিতার ইঙ্গিত!',
    en: 'Warm smile & open posture — genuine trust!',
  },
  shocked: {
    bn: 'চোখ ছানাবড়া! অপ্রত্যাশিত চালে পুরোপুরি চমকে গেছেন!',
    en: 'Wide-eyed shock — completely caught off guard!',
  },
  guarded: {
    bn: 'হাত গুটিয়ে শক্ত হয়ে আছেন — আত্মরক্ষার অবস্থান।',
    en: 'Arms crossed tightly — defensive lockdown.',
  },
};

interface HumanCharacterProps {
  characterId: CharacterId | 'player';
  bodyLanguage: BodyLanguageState;
  lang: Language;
  dialogue?: string;
  memoryTag?: string;
  facing?: 'left' | 'right';
  minimal?: boolean;
}

export const HumanCharacter: React.FC<HumanCharacterProps> = ({
  characterId,
  bodyLanguage,
  lang,
  dialogue,
  memoryTag,
  facing = 'left',
  minimal = false,
}) => {
  const c = PEEPS[characterId];
  const cueText = BODY_LANGUAGE_CUES[bodyLanguage][lang];

  const eyeShiftX = bodyLanguage === 'avert_eyes' ? 4.5 : facing === 'right' ? 2 : -2;
  const eyeShiftY = bodyLanguage === 'avert_eyes' ? 2 : 0;

  const browL =
    bodyLanguage === 'furrow_brow' || bodyLanguage === 'guarded'
      ? 'M 68 82 L 84 87'
      : bodyLanguage === 'shocked'
      ? 'M 68 74 Q 76 68 84 74'
      : bodyLanguage === 'scratch_head' || bodyLanguage === 'fidget_fingers'
      ? 'M 68 83 Q 76 77 84 81'
      : 'M 68 79 Q 76 76 84 79';

  const browR =
    bodyLanguage === 'furrow_brow' || bodyLanguage === 'guarded'
      ? 'M 116 87 L 132 82'
      : bodyLanguage === 'shocked'
      ? 'M 116 74 Q 124 68 132 74'
      : bodyLanguage === 'scratch_head' || bodyLanguage === 'fidget_fingers'
      ? 'M 116 81 Q 124 77 132 83'
      : 'M 116 79 Q 124 76 132 79';

  const mouth = (() => {
    switch (bodyLanguage) {
      case 'warm_smile':
      case 'confident':
        return <path d="M 84 114 Q 100 128 116 114" fill="none" stroke="#18181B" strokeWidth="3.2" strokeLinecap="round" />;
      case 'rub_hands':
        return <path d="M 86 116 Q 102 124 118 111" fill="none" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />;
      case 'shocked':
        return <ellipse cx="100" cy="117" rx="7" ry="9" fill="#18181B" />;
      case 'furrow_brow':
      case 'guarded':
        return <path d="M 86 120 Q 100 113 114 120" fill="none" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />;
      case 'fidget_fingers':
      case 'scratch_head':
      case 'avert_eyes':
        return <path d="M 88 118 Q 100 116 112 120" fill="none" stroke="#18181B" strokeWidth="2.8" strokeLinecap="round" />;
      default:
        return <path d="M 88 116 Q 100 120 112 116" fill="none" stroke="#18181B" strokeWidth="2.8" strokeLinecap="round" />;
    }
  })();

  const peepSvg = (
    <svg
      viewBox="0 0 200 200"
      className="w-full h-full max-w-[190px] max-h-[190px] select-none overflow-visible"
      role="img"
      aria-label={`${c.name[lang]} — ${cueText}`}
    >
      <g className="anim-breathe">
        {/* Soft floor shadow */}
        <ellipse cx="100" cy="186" rx="48" ry="8" fill="#0F172A" opacity="0.1" />

        {/* Signature ncase-style Peep Torso + Head */}
        <path
          d="M 52 184 C 52 135 56 125 65 118 C 58 106 58 72 68 58 C 78 44 122 44 132 58 C 142 72 142 106 135 118 C 144 125 148 135 148 184 Z"
          fill={c.bodyColor}
          stroke="#18181B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Character Signature Props (Hats / Ears / Halo / Horns / Glasses) */}
        {c.prop === 'cat_ears' && (
          <g stroke="#18181B" strokeWidth="3.2" fill={c.bodyColor} strokeLinejoin="round">
            <polygon points="66,64 56,34 82,50" />
            <polygon points="134,64 144,34 118,50" />
          </g>
        )}
        {c.prop === 'halo' && (
          <ellipse cx="100" cy="34" rx="26" ry="7" fill="none" stroke="#F59E0B" strokeWidth="4" />
        )}
        {c.prop === 'horns' && (
          <g fill="#DC2626" stroke="#18181B" strokeWidth="2.8" strokeLinejoin="round">
            <path d="M 72 52 Q 62 32 76 36 Q 80 42 82 48 Z" />
            <path d="M 128 52 Q 138 32 124 36 Q 120 42 118 48 Z" />
          </g>
        )}
        {c.prop === 'cap' && (
          <g stroke="#18181B" strokeWidth="3.2" strokeLinejoin="round">
            <path d="M 62 64 C 66 36 134 36 138 64 Z" fill="#1E293B" />
            <path d="M 56 64 L 152 64" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
        {c.prop === 'detective' && (
          <g stroke="#18181B" strokeWidth="3" strokeLinejoin="round">
            <path d="M 62 62 C 66 36 134 36 138 62 Z" fill="#0F766E" />
            <path d="M 52 62 Q 100 54 148 62 Q 132 70 100 66 Q 68 70 52 62 Z" fill="#115E59" />
          </g>
        )}
        {c.prop === 'crown' && (
          <polygon
            points="72,50 76,28 90,40 100,24 110,40 124,28 128,50"
            fill="#FBBF24"
            stroke="#18181B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}
        {c.prop === 'bow' && (
          <g fill="#F43F5E" stroke="#18181B" strokeWidth="2.6" strokeLinejoin="round">
            <polygon points="100,48 84,38 84,56" />
            <polygon points="100,48 116,38 116,56" />
            <circle cx="100" cy="48" r="4" />
          </g>
        )}

        {/* Face Eyes (blinking + expressive gaze) */}
        <g className="anim-blink">
          <ellipse cx="78" cy="94" rx="8" ry={bodyLanguage === 'shocked' ? 10 : 8} fill="#FFFFFF" stroke="#18181B" strokeWidth="2.6" />
          <circle cx={78 + eyeShiftX} cy={94 + eyeShiftY} r="3.6" fill="#18181B" />

          <ellipse cx="122" cy="94" rx="8" ry={bodyLanguage === 'shocked' ? 10 : 8} fill="#FFFFFF" stroke="#18181B" strokeWidth="2.6" />
          <circle cx={122 + eyeShiftX} cy={94 + eyeShiftY} r="3.6" fill="#18181B" />
        </g>

        {c.prop === 'glasses' && (
          <g stroke="#18181B" strokeWidth="2.8" fill="none">
            <rect x="65" y="83" width="26" height="21" rx="5" />
            <rect x="109" y="83" width="26" height="21" rx="5" />
            <line x1="91" y1="93" x2="109" y2="93" />
          </g>
        )}

        {/* Eyebrows & Mouth */}
        <path d={browL} fill="none" stroke="#18181B" strokeWidth="3.2" strokeLinecap="round" />
        <path d={browR} fill="none" stroke="#18181B" strokeWidth="3.2" strokeLinecap="round" />
        {mouth}

        {/* Articulated Hands Performing Real-Time Body Language */}
        {bodyLanguage === 'scratch_head' && (
          <g className="anim-scratch">
            <path d="M 142 150 Q 166 105 138 68" fill="none" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
            <circle cx="136" cy="66" r="8" fill={c.bodyColor} stroke="#18181B" strokeWidth="3" />
          </g>
        )}

        {bodyLanguage === 'rub_hands' && (
          <g className="anim-rub">
            <path d="M 58 148 Q 80 156 96 150" fill="none" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
            <path d="M 142 148 Q 120 156 104 150" fill="none" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="100" cy="150" rx="13" ry="8" fill={c.bodyColor} stroke="#18181B" strokeWidth="3" />
          </g>
        )}

        {bodyLanguage === 'fidget_fingers' && (
          <g className="anim-fidget">
            <path d="M 60 154 L 90 162 M 140 154 L 110 162" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="100" cy="162" rx="14" ry="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.8" />
          </g>
        )}

        {bodyLanguage === 'guarded' && (
          <g>
            <rect x="64" y="142" width="72" height="16" rx="8" fill={c.bodyColor} stroke="#18181B" strokeWidth="3.2" />
          </g>
        )}

        {bodyLanguage === 'avert_eyes' && (
          <g>
            <path d="M 140 150 Q 152 128 130 122" fill="none" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="128" cy="122" r="7" fill={c.bodyColor} stroke="#18181B" strokeWidth="2.8" />
          </g>
        )}

        {(bodyLanguage === 'warm_smile' || bodyLanguage === 'confident') && (
          <g>
            <path d="M 52 148 Q 36 132 42 118" fill="none" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="42" cy="116" r="7" fill={c.bodyColor} stroke="#18181B" strokeWidth="2.8" />
          </g>
        )}
      </g>
    </svg>
  );

  if (minimal) {
    return (
      <div className="flex flex-col items-center">
        <div className="w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center">{peepSvg}</div>
        <div className="text-center mt-1">
          <div className="text-sm font-bold text-slate-900">{c.name[lang]}</div>
          <div className="text-xs text-slate-500">{c.role[lang]}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-slate-900 rounded-2xl overflow-hidden shadow-[4px_4px_0px_#0F172A]">
      <div className="bg-[#FAFAFA] px-5 pt-5 pb-3 flex flex-col items-center relative">
        {memoryTag && (
          <div className="self-end text-xs font-bold text-amber-700 mb-1">{memoryTag}</div>
        )}
        <div className="w-44 h-44 flex items-center justify-center">{peepSvg}</div>
        <div className="text-center mt-2">
          <h3 className="text-lg font-bold text-slate-900">{c.name[lang]}</h3>
          <p className="text-xs font-medium text-slate-500">{c.role[lang]}</p>
        </div>
      </div>

      <div className="px-4 py-2.5 bg-slate-100 border-t-2 border-slate-900 text-xs text-slate-800 leading-relaxed">
        <span className="font-bold">{lang === 'bn' ? 'পর্যবেক্ষণ: ' : 'Body Tell: '}</span>
        {cueText}
      </div>

      {dialogue && (
        <div className="px-4 py-3 bg-white border-t border-slate-200 text-sm font-medium text-slate-900 leading-relaxed">
          “{dialogue}”
        </div>
      )}
    </div>
  );
};
