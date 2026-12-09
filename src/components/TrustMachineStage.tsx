import React from 'react';
import { BodyLanguageState, CharacterId, Language } from '../types/game';
import { HumanCharacter } from './HumanCharacter';

interface TrustMachineStageProps {
  lang: Language;
  opponentId: CharacterId;
  opponentBody: BodyLanguageState;
  playerBody: BodyLanguageState;
  isRevealing: boolean;
  lastMove?: {
    playerActual: 'C' | 'D';
    oppMove: 'C' | 'D';
    playerGain: number;
    oppGain: number;
    miscommunication: boolean;
  } | null;
  playerScoreLabel: string;
  oppScoreLabel: string;
  dialogue: string;
}

export const TrustMachineStage: React.FC<TrustMachineStageProps> = ({
  lang,
  opponentId,
  opponentBody,
  playerBody,
  isRevealing,
  lastMove,
  playerScoreLabel,
  oppScoreLabel,
  dialogue,
}) => {
  const activeCell = lastMove
    ? `${lastMove.playerActual}${lastMove.oppMove}`
    : null;

  return (
    <div className="bg-white border-2 border-slate-900 rounded-2xl p-5 sm:p-6 shadow-[5px_5px_0px_#0F172A] space-y-5">
      {/* Dramatic Dialogue Banner */}
      <div className="text-center max-w-xl mx-auto">
        <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
          “{dialogue}”
        </p>
      </div>

      {/* Center Stage: Player <---> TRUST MACHINE <---> Opponent */}
      <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 py-2 bg-[#FAFAFA] border-2 border-slate-200 rounded-xl px-4">
        {/* Left: Player */}
        <div className="flex flex-col items-center">
          <HumanCharacter
            characterId="player"
            bodyLanguage={playerBody}
            lang={lang}
            facing="right"
            minimal
          />
          <div className="mt-1 font-mono-num text-sm font-bold text-blue-700">{playerScoreLabel}</div>
        </div>

        {/* Center: Nicky Case Style Illustrated Coin Machine */}
        <div className="flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 180 150"
            className={`w-44 h-36 select-none transition-transform duration-150 ${
              isRevealing ? 'scale-105 animate-pulse' : ''
            }`}
          >
            {/* Input Pipes Left & Right */}
            <path d="M 10 48 L 48 48" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
            <path d="M 170 48 L 132 48" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />

            {/* Coins flying in/out */}
            {lastMove && !isRevealing && (
              <>
                <circle
                  cx="26"
                  cy="34"
                  r="11"
                  fill={lastMove.playerGain > 0 ? '#FBBF24' : lastMove.playerGain < 0 ? '#EF4444' : '#CBD5E1'}
                  stroke="#18181B"
                  strokeWidth="2.5"
                />
                <text x="26" y="38" textAnchor="middle" fontSize="9" fontWeight="800" fill="#18181B">
                  {lastMove.playerGain > 0 ? '+3' : lastMove.playerGain === 5000 ? '+5' : lastMove.playerGain < 0 ? '-1' : '0'}
                </text>

                <circle
                  cx="154"
                  cy="34"
                  r="11"
                  fill={lastMove.oppGain > 0 ? '#FBBF24' : lastMove.oppGain < 0 ? '#EF4444' : '#CBD5E1'}
                  stroke="#18181B"
                  strokeWidth="2.5"
                />
                <text x="154" y="38" textAnchor="middle" fontSize="9" fontWeight="800" fill="#18181B">
                  {lastMove.oppGain > 0 ? (lastMove.oppGain === 5000 ? '+5' : '+3') : lastMove.oppGain < 0 ? '-1' : '0'}
                </text>
              </>
            )}

            {/* Machine Main Chassis */}
            <rect
              x="44"
              y="28"
              width="92"
              height="94"
              rx="12"
              fill={lastMove?.miscommunication ? '#FEF3C7' : '#E2E8F0'}
              stroke="#18181B"
              strokeWidth="3.5"
            />
            <rect x="56" y="42" width="68" height="40" rx="6" fill="#18181B" />

            {/* Machine Screen Readout */}
            <text x="90" y="60" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#94A3B8">
              {isRevealing
                ? lang === 'bn'
                  ? 'অপেক্ষা...'
                  : 'LOCKING...'
                : lastMove?.miscommunication
                ? lang === 'bn'
                  ? 'ভুল বোঝাবুঝি!'
                  : 'NOISE!'
                : 'TRUST'}
            </text>
            <text x="90" y="75" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FBBF24">
              {isRevealing
                ? '•••'
                : lastMove
                ? `${lastMove.playerActual === 'C' ? '✓' : '✕'} · ${lastMove.oppMove === 'C' ? '✓' : '✕'}`
                : 'MACHINE'}
            </text>

            {/* Bottom Output Chutes */}
            <path d="M 62 122 L 50 138" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
            <path d="M 118 122 L 130 138" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>

        {/* Right: Opponent */}
        <div className="flex flex-col items-center">
          <HumanCharacter
            characterId={opponentId}
            bodyLanguage={opponentBody}
            lang={lang}
            facing="left"
            minimal
          />
          <div className="mt-1 font-mono-num text-sm font-bold text-slate-900">{oppScoreLabel}</div>
        </div>
      </div>

      {/* 2x2 Visual Payoff Matrix (ncase.me/trust signature) */}
      <div className="grid grid-cols-2 gap-2 max-w-lg mx-auto text-xs">
        <div
          className={`p-2.5 rounded-lg border-2 text-center transition-colors ${
            activeCell === 'CC'
              ? 'bg-emerald-100 border-slate-900 font-bold'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          <div>{lang === 'bn' ? 'দুজনেই সহযোগিতা' : 'Both Cooperate'}</div>
          <div className="font-mono-num text-emerald-700 font-bold mt-0.5">+3k / +3k</div>
        </div>

        <div
          className={`p-2.5 rounded-lg border-2 text-center transition-colors ${
            activeCell === 'CD'
              ? 'bg-red-100 border-slate-900 font-bold'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          <div>{lang === 'bn' ? 'আপনি সহযোগিতা · সে প্রতারণা' : 'You Cooperate · They Cheat'}</div>
          <div className="font-mono-num text-red-700 font-bold mt-0.5">-1k / +5k</div>
        </div>

        <div
          className={`p-2.5 rounded-lg border-2 text-center transition-colors ${
            activeCell === 'DC'
              ? 'bg-amber-100 border-slate-900 font-bold'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          <div>{lang === 'bn' ? 'আপনি প্রতারণা · সে সহযোগিতা' : 'You Cheat · They Cooperate'}</div>
          <div className="font-mono-num text-amber-800 font-bold mt-0.5">+5k / -1k</div>
        </div>

        <div
          className={`p-2.5 rounded-lg border-2 text-center transition-colors ${
            activeCell === 'DD'
              ? 'bg-slate-200 border-slate-900 font-bold'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          <div>{lang === 'bn' ? 'দুজনেই প্রতারণা' : 'Both Cheat'}</div>
          <div className="font-mono-num text-slate-700 font-bold mt-0.5">0 / 0</div>
        </div>
      </div>
    </div>
  );
};
