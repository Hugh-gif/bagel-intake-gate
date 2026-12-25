/**
 * Core domain types for bagel-intake-gate (姜贝果 · 私教课前评估与说明).
 * Pure TypeScript definitions — zero React, DOM, or storage dependencies.
 */

export type ServiceMode = 'offline_1v1' | 'online_monthly';

export type BiologicalSex = 'male' | 'female';

export type ActivityLevel =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active';

export type DiningOutFrequency =
  | 'rarely'
  | 'sometimes'
  | 'often'
  | 'almost_daily';

export type ProteinIntakeHabit =
  | 'adequate'
  | 'inconsistent'
  | 'meat_averse_or_difficult';

export type FitLabComplianceLevel = 'willing' | 'hesitant' | 'refuse';

export type MaleBodyFatRange =
  | 'male_under_12'
  | 'male_12_15'
  | 'male_16_20'
  | 'male_21_25'
  | 'male_26_30'
  | 'male_over_30';

export type FemaleBodyFatRange =
  | 'female_under_20'
  | 'female_20_24'
  | 'female_25_29'
  | 'female_30_34'
  | 'female_35_39'
  | 'female_over_40';

export type VisualBodyFatRange = MaleBodyFatRange | FemaleBodyFatRange;

export interface Step1AssessmentInput {
  clientName: string;
  serviceMode: ServiceMode;
  sex: BiologicalSex;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  visualBodyFatRange: VisualBodyFatRange;
  targetWeightKg: number;
  expectedWeeks: number;
  weeklyTrainingSessions: number;
  averageSleepHours: number;
  activityLevel: ActivityLevel;
  diningOutFrequency: DiningOutFrequency;
  proteinHabit: ProteinIntakeHabit;
  fitLabCompliance: FitLabComplianceLevel;
}

export type ParqQuestionId = 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7';

export type ParqAnswers = Partial<Record<ParqQuestionId, boolean>>;

export type ChronicJointArea =
  | 'cervical_spine'
  | 'shoulder'
  | 'elbow_wrist'
  | 'lumbar_spine'
  | 'hip'
  | 'knee'
  | 'ankle_foot';

export type ClauseId = 'c1' | 'c2' | 'c3' | 'c4' | 'c5';

export type ClauseAcceptanceMap = Record<ClauseId, boolean>;

export interface Step2GateInput {
  parqAnswers: ParqAnswers;
  chronicJointAreas: ChronicJointArea[];
  chronicJointNotes: string;
  acceptedClauses: ClauseAcceptanceMap;
}

export type ClauseModeScope = ServiceMode | 'common';

export interface ServiceClause {
  id: ClauseId;
  title: string;
  content: string;
  modeScope: ClauseModeScope;
}

export type AssessmentValidationField =
  | 'age'
  | 'heightCm'
  | 'currentWeightKg'
  | 'targetWeightKg'
  | 'expectedWeeks'
  | 'averageSleepHours'
  | 'weeklyTrainingSessions';

export interface AssessmentValidationError {
  field: AssessmentValidationField;
  message: string;
}

export type GoalDirection = 'fat_loss' | 'muscle_gain' | 'recomposition';

export type ExpectationStatus = 'realistic' | 'unrealistic_fast';

export type ResistanceLevel = 'low' | 'medium' | 'high';

export type ResistanceTagCode =
  | 'high_dining_out'
  | 'insufficient_sleep'
  | 'protein_difficulty'
  | 'low_training_frequency'
  | 'fitlab_refuse'
  | 'fitlab_hesitant';

export interface ResistanceTag {
  code: ResistanceTagCode;
  label: string;
  severity: 'medium' | 'high';
}

export interface NumericRange {
  min: number;
  max: number;
}

export interface AssessmentReport {
  bmrKcal: number;
  tdeeCenterKcal: number;
  tdeeRangeKcal: NumericRange;
  goalDirection: GoalDirection;
  weightDeltaKg: number;
  recommendedWeeksRange: NumericRange;
  expectationStatus: ExpectationStatus;
  /**
   * Relative time-shortening deviation when expectedWeeks < minRecommendedWeeks,
   * calculated as (minRecommendedWeeks - expectedWeeks) / minRecommendedWeeks (0 when realistic).
   */
  paceDeviationRatio: number;
  /**
   * Percentage by which the requested pace exceeds the upper safe boundary (0 when realistic).
   */
  speedOvershootPercent: number;
  expectationSummary: string;
  resistanceLevel: ResistanceLevel;
  resistanceTags: ResistanceTag[];
}

export type AssessmentAuditResult =
  | { ok: true; report: AssessmentReport }
  | { ok: false; errors: AssessmentValidationError[] };

export interface ParqQuestion {
  id: ParqQuestionId;
  order: number;
  category: string;
  text: string;
}

export type ParqStatus = 'incomplete' | 'medical_hold' | 'cleared';

export interface ParqEvaluationResult {
  status: ParqStatus;
  unansweredIds: ParqQuestionId[];
  flaggedIds: ParqQuestionId[];
  canGenerateProtocol: boolean;
  advisoryMessage: string;
}

export interface DigestPayload {
  mode: ServiceMode;
  step1: Step1AssessmentInput;
  step2: Step2GateInput;
  timestampISO: string;
}
