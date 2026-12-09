import { Language, PlayerProgress } from '../types/game';

export const DEFAULT_PROGRESS: PlayerProgress = {
  capital: 50000,
  reputation: 62,
  completedPsychIds: [],
  completedBusinessIds: [],
  psychScores: {
    lossAversion: 50,
    sunkCost: 50,
    confirmationBias: 50,
    herdResistance: 50,
    anchoringResistance: 50,
    reciprocity: 50,
  },
  decisionLog: [],
  characterMemories: {},
  soundMuted: false,
  ambientEnabled: false,
};

export function createFreshProgress(): PlayerProgress {
  return {
    ...DEFAULT_PROGRESS,
    psychScores: { ...DEFAULT_PROGRESS.psychScores },
    completedPsychIds: [],
    completedBusinessIds: [],
    decisionLog: [],
    characterMemories: {},
  };
}

export function formatMoney(amount: number, lang: Language): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(Math.round(amount));
  if (lang === 'bn') {
    return `${sign}৳${abs.toLocaleString('en-IN')}`;
  }
  return `${sign}$${abs.toLocaleString('en-US')}`;
}
