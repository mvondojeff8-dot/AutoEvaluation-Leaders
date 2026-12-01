export type AxisId = 'axe1' | 'axe2' | 'axe3' | 'axe4';

export interface QuestionOption {
  id: string;
  label: string;
  points: number;
}

export interface InlineFollowUp {
  code: string;
  label: string;
  placeholder: string;
}

export interface ScoredQuestion {
  code: string;
  axisId: AxisId;
  title: string;
  prompt: string;
  maxPoints: number;
  options: QuestionOption[];
  inlineTextQuestion?: InlineFollowUp;
}

export interface OpenQuestion {
  code: string;
  category: 'precision' | 'open';
  title: string;
  prompt: string;
  placeholder: string;
}

export interface AxisDefinition {
  id: AxisId;
  number: number;
  title: string;
  shortTitle: string;
  maxPoints: number;
  description: string;
}

export interface RespondentProfile {
  fullName: string;
  year: string;
}

export interface AxisScoreSummary {
  axis: AxisDefinition;
  score: number;
  maxPoints: number;
  percentage: number;
}

export interface AppreciationTier {
  label: string;
  summary: string;
  pastoralGuidance: string;
  tone: 'excellent' | 'solid' | 'developing' | 'renewal';
}

export interface CompletedEvaluation {
  id: string;
  submittedAt: string;
  profile: RespondentProfile;
  answers: Record<string, string>; // question code -> option id
  openResponses: Record<string, string>; // P1, P2, O1, O2 -> text
  totalScore: number;
  maxTotalScore: number;
  axisScores: AxisScoreSummary[];
  tier: AppreciationTier;
}
