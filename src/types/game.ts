export type Language = 'bn' | 'en';

export type GameSection = 'home' | 'people' | 'psychology' | 'business' | 'ecosystem' | 'report';

export type PsychModuleId =
  | 'loss_aversion'
  | 'sunk_cost'
  | 'confirmation_bias'
  | 'social_proof'
  | 'anchoring'
  | 'iterated_trust';

export type BusinessModelId =
  | 'subscription'
  | 'freemium'
  | 'volume_vs_margin'
  | 'price_war'
  | 'partnership';

export type BodyLanguageState =
  | 'calm'
  | 'confident'
  | 'scratch_head'
  | 'rub_hands'
  | 'fidget_fingers'
  | 'avert_eyes'
  | 'furrow_brow'
  | 'warm_smile'
  | 'shocked'
  | 'guarded';

export type CharacterId =
  | 'tarek'
  | 'nadia'
  | 'karim'
  | 'rahman'
  | 'rashed'
  | 'ayan'
  | 'sabbir'
  | 'mira'
  | 'raihan'
  | 'tania'
  | 'hasan'
  | 'farhana'
  | 'bikram';

export interface PsychDimensionScores {
  lossAversion: number;
  sunkCost: number;
  confirmationBias: number;
  herdResistance: number;
  anchoringResistance: number;
  reciprocity: number;
}

export interface DecisionLogItem {
  id: string;
  category: 'psychology' | 'business';
  title: { bn: string; en: string };
  choice: { bn: string; en: string };
  capitalDelta: number;
  reputationDelta: number;
  insight: { bn: string; en: string };
}

export interface PlayerProgress {
  capital: number;
  reputation: number;
  completedPsychIds: string[];
  completedBusinessIds: string[];
  psychScores: PsychDimensionScores;
  decisionLog: DecisionLogItem[];
  characterMemories: Record<string, 'trusted' | 'betrayed' | 'forgiven' | 'cautious'>;
  soundMuted: boolean;
  ambientEnabled: boolean;
}
