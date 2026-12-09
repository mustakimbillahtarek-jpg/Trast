import React, { useState } from 'react';
import { ArrowLeft, Check, Copy, Download, RotateCcw } from 'lucide-react';
import { Language, PlayerProgress } from '../types/game';
import { formatMoney } from '../utils/storage';
import { soundEngine } from '../utils/audio';

interface FinalReportProps {
  lang: Language;
  progress: PlayerProgress;
  onBackHome: () => void;
  onResetAll: () => void;
}

export const FinalReport: React.FC<FinalReportProps> = ({ lang, progress, onBackHome, onResetAll }) => {
  const [copied, setCopied] = useState(false);

  const scores = progress.psychScores;
  const avgPsych = Math.round(
    (scores.lossAversion +
      scores.sunkCost +
      scores.confirmationBias +
      scores.herdResistance +
      scores.anchoringResistance +
      scores.reciprocity) /
      6
  );

  const archetype = (() => {
    if (avgPsych >= 75 && progress.reputation >= 65) {
      return {
        title: {
          bn: 'কৌশলী বিশ্বাস-নির্মাতা (Strategic Trust Builder)',
          en: 'Strategic Trust Builder',
        },
        summary: {
          bn: 'আপনি আবেগ ও ভয়কে জয় করে যুক্তি দিয়ে সিদ্ধান্ত নিয়েছেন, আবার ব্যবসায়িক সম্পর্কেও ন্যায্যতা ও ক্ষমার ভারসাম্য রেখেছেন।',
          en: 'You balanced analytical discipline with fairness and measured forgiveness—creating durable, high-trust networks.',
        },
      };
    }
    if (scores.reciprocity >= 70 && progress.reputation >= 60) {
      return {
        title: {
          bn: 'ক্ষমাশীল কৌশলবিদ (Forgiving Collaborator)',
          en: 'Forgiving Collaborator',
        },
        summary: {
          bn: 'আপনার সবচেয়ে বড় শক্তি হলো পারস্পরিক সহযোগিতা ও ভুল বোঝাবুঝি সামলানোর ধৈর্য।',
          en: 'Your strength lies in reciprocity and patience under noise—just watch out for unrepentant exploiters.',
        },
      };
    }
    if (avgPsych >= 65 && progress.reputation < 55) {
      return {
        title: {
          bn: 'হিসাবি বাস্তববাদী (Sharp Tactician)',
          en: 'Sharp Tactician',
        },
        summary: {
          bn: 'আপনি সংখ্যা, অ্যাঙ্করিং এবং বাজারের ফাঁদ দারুণভাবে এড়িয়ে গেছেন, তবে দীর্ঘমেয়াদে সুনাম আরও মূল্যবান।',
          en: 'You dodged cognitive traps sharply, though short-term plays cost long-term network reputation.',
        },
      };
    }
    return {
      title: {
        bn: 'অভিজ্ঞতালব্ধ অভিযাত্রী (Evolving Strategist)',
        en: 'Evolving Strategist',
      },
      summary: {
        bn: 'মানুষের মনস্তাত্ত্বিক ফাঁদগুলো স্বাভাবিকভাবেই আমাদের প্রভাবিত করে। এই খেলার অভিজ্ঞতা আপনার বাস্তব সিদ্ধান্তকে আরও শাণিত করবে।',
        en: 'Cognitive traps pull at all of us. Every round played here sharpens how you read people and markets.',
      },
    };
  })();

  const dimensions = [
    { key: 'lossAversion', label: { bn: 'ক্ষতির ভয় নিয়ন্ত্রণ (Loss Aversion)', en: 'Loss Aversion Control' }, val: scores.lossAversion },
    { key: 'sunkCost', label: { bn: 'ডুবন্ত মায়া ত্যাগ (Sunk Cost)', en: 'Sunk Cost Discipline' }, val: scores.sunkCost },
    { key: 'confirmationBias', label: { bn: 'সত্য যাচাই (Bias Check)', en: 'Bias Resistance' }, val: scores.confirmationBias },
    { key: 'herdResistance', label: { bn: 'ভিড়ের চাপে স্বকীয়তা (Herd)', en: 'Herd Independence' }, val: scores.herdResistance },
    { key: 'anchoringResistance', label: { bn: 'অ্যাঙ্কর প্রতিরোধ (Anchoring)', en: 'Anchor Resistance' }, val: scores.anchoringResistance },
    { key: 'reciprocity', label: { bn: 'সহযোগিতা ও ক্ষমা (Reciprocity)', en: 'Reciprocity & Trust' }, val: scores.reciprocity },
  ];

  const handleCopy = async () => {
    soundEngine.playClick();
    const text = [
      lang === 'bn' ? 'বিশ্বাসের বিবর্তন — পারফরম্যান্স রিপোর্ট' : 'The Evolution of Trust — Performance Report',
      `${lang === 'bn' ? 'প্রোফাইল' : 'Profile'}: ${archetype.title[lang]}`,
      `${lang === 'bn' ? 'মূলধন' : 'Capital'}: ${formatMoney(progress.capital, lang)} | ${lang === 'bn' ? 'সুনাম' : 'Reputation'}: ${progress.reputation}/100`,
      `${lang === 'bn' ? 'মনস্তাত্ত্বিক ভারসাম্য' : 'Psych Score'}: ${avgPsych}/100`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Ignore
    }
  };

  const handleDownloadCard = () => {
    soundEngine.playCoinGain();
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 1200, 675);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, 1116, 591);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 22px sans-serif';
    ctx.fillText(
      lang === 'bn'
        ? 'বিশ্বাসের বিবর্তন · সাইকোলজি ও বিজনেস রিপোর্ট'
        : 'The Evolution of Trust · Psychology & Business Report',
      80,
      108
    );

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 38px sans-serif';
    ctx.fillText(archetype.title[lang], 80, 168);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(80, 210, 320, 110);
    ctx.fillRect(430, 210, 320, 110);
    ctx.fillRect(780, 210, 340, 110);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 18px sans-serif';
    ctx.fillText(lang === 'bn' ? 'চূড়ান্ত মূলধন' : 'Final Capital', 105, 250);
    ctx.fillText(lang === 'bn' ? 'নেটওয়ার্ক সুনাম' : 'Network Reputation', 455, 250);
    ctx.fillText(lang === 'bn' ? 'মনস্তাত্ত্বিক ভারসাম্য' : 'Psychology Score', 805, 250);

    ctx.fillStyle = '#34D399';
    ctx.font = '700 32px monospace';
    ctx.fillText(formatMoney(progress.capital, lang), 105, 295);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(`${progress.reputation} / 100`, 455, 295);
    ctx.fillText(`${avgPsych} / 100`, 805, 295);

    dimensions.forEach((d, i) => {
      const y = 372 + i * 38;
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 18px sans-serif';
      ctx.fillText(d.label[lang], 80, y);

      ctx.fillStyle = '#1E293B';
      ctx.fillRect(540, y - 14, 480, 14);
      ctx.fillStyle = d.val >= 70 ? '#10B981' : d.val >= 50 ? '#3B82F6' : '#F59E0B';
      ctx.fillRect(540, y - 14, (480 * d.val) / 100, 14);

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 18px monospace';
      ctx.fillText(`${d.val}%`, 1045, y);
    });

    const link = document.createElement('a');
    link.download = 'evolution-of-trust-report.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-8">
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

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-slate-50 active:translate-y-0.5 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? (lang === 'bn' ? 'কপি হয়েছে' : 'Copied') : lang === 'bn' ? 'রিপোর্ট কপি' : 'Copy Report'}</span>
            </button>

            <button
              onClick={handleDownloadCard}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#FBBF24] border-2 border-slate-900 border-b-4 text-slate-900 text-sm font-bold rounded-xl hover:bg-amber-300 active:translate-y-0.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'bn' ? 'শেয়ার কার্ড (PNG)' : 'Download Card (PNG)'}</span>
            </button>

            <button
              onClick={onResetAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-bold text-red-700 border-2 border-slate-900 border-b-4 bg-white hover:bg-red-50 active:translate-y-0.5 rounded-xl cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{lang === 'bn' ? 'নতুন শুরু' : 'Restart'}</span>
            </button>
          </div>
        </div>

        <div className="border-t-2 border-slate-200 pt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {lang === 'bn' ? 'চূড়ান্ত বিশ্লেষণ · আপনার সিদ্ধান্তের আয়না' : 'Final Analysis · Your Decision Profile'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{archetype.title[lang]}</h2>
          </div>

          <div className="text-xs font-bold text-slate-600 font-mono-num">
            {lang === 'bn'
              ? `সাইকোলজি ${progress.completedPsychIds.length}/৬ · বিজনেস ${progress.completedBusinessIds.length}/৫`
              : `Psychology ${progress.completedPsychIds.length}/6 · Business ${progress.completedBusinessIds.length}/5`}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border-2 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_#0F172A]">
          <p className="text-xs font-bold text-slate-500">{lang === 'bn' ? 'সঞ্চিত মূলধন' : 'Total Capital'}</p>
          <p className="text-2xl font-bold font-mono-num text-emerald-700 mt-1">
            {formatMoney(progress.capital, lang)}
          </p>
        </div>

        <div className="bg-white border-2 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_#0F172A]">
          <p className="text-xs font-bold text-slate-500">{lang === 'bn' ? 'নেটওয়ার্ক সুনাম' : 'Network Reputation'}</p>
          <p className="text-2xl font-bold font-mono-num text-slate-900 mt-1">{progress.reputation}/100</p>
        </div>

        <div className="bg-white border-2 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_#0F172A]">
          <p className="text-xs font-bold text-slate-500">{lang === 'bn' ? 'গড় মনস্তাত্ত্বিক দক্ষতা' : 'Avg Psychology Score'}</p>
          <p className="text-2xl font-bold font-mono-num text-slate-900 mt-1">{avgPsych}/100</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            {lang === 'bn' ? 'ব্যক্তিত্ব ও নেতৃত্বের সারসংক্ষেপ' : 'Behavioral Summary'}
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">{archetype.summary[lang]}</p>
          <div className="pt-3 border-t-2 border-slate-200 text-xs text-slate-600 leading-relaxed">
            {lang === 'bn'
              ? 'মূল গেম থিওরি শিক্ষা: বিশ্বাস পুনরাবৃত্ত লেনদেন, ন্যায্যতা ও ভুল বোঝাবুঝি ক্ষমার ওপর টিকে থাকে।'
              : 'Core takeaway: Trust survives through repeated interactions, clear boundaries, and forgiving occasional noise.'}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A] space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            {lang === 'bn' ? '৬টি মনস্তাত্ত্বিক সূচকের মূল্যায়ন' : '6 Psychological Dimensions'}
          </h3>
          <div className="space-y-4">
            {dimensions.map((d) => (
              <div key={d.key} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-800">{d.label[lang]}</span>
                  <span className="font-mono-num font-bold text-slate-900">{d.val}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 border border-slate-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      d.val >= 75 ? 'bg-emerald-500' : d.val >= 50 ? 'bg-blue-500' : 'bg-[#FBBF24]'
                    }`}
                    style={{ width: `${d.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-[4px_4px_0px_#0F172A]">
        <h3 className="text-lg font-bold text-slate-900 mb-4">
          {lang === 'bn' ? 'আপনার সাম্প্রতিক সিদ্ধান্তের খতিয়ান' : 'Recent Decision Ledger'}
        </h3>
        {progress.decisionLog.length === 0 ? (
          <p className="text-sm text-slate-500">
            {lang === 'bn'
              ? 'এখনো কোনো অধ্যায় সম্পন্ন হয়নি। সাইকোলজি ল্যাব বা বিজনেস সিমুলেটর থেকে খেলা শুরু করুন!'
              : 'No rounds completed yet. Start playing in the Psychology Arena or Business Simulator!'}
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {progress.decisionLog.map((item) => (
              <div key={item.id} className="py-3.5 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="text-sm font-bold text-slate-900">
                    {item.title[lang]} · <span className="font-normal text-slate-600">{item.choice[lang]}</span>
                  </div>
                  <p className="text-xs text-slate-600">{item.insight[lang]}</p>
                </div>
                <div className="text-right font-mono-num text-sm">
                  <div className={item.capitalDelta >= 0 ? 'text-emerald-700 font-bold' : 'text-red-700 font-bold'}>
                    {item.capitalDelta >= 0 ? `+${formatMoney(item.capitalDelta, lang)}` : formatMoney(item.capitalDelta, lang)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {lang === 'bn' ? 'সুনাম' : 'Rep'}{' '}
                    {item.reputationDelta >= 0 ? `+${item.reputationDelta}` : item.reputationDelta}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
