import type {
  ActivityLevel,
  AssessmentAuditResult,
  AssessmentValidationError,
  BiologicalSex,
  ExpectationStatus,
  GoalDirection,
  NumericRange,
  ResistanceLevel,
  ResistanceTag,
  Step1AssessmentInput,
} from './types';

export const ASSESSMENT_BOUNDS = {
  age: { min: 14, max: 80 },
  heightCm: { min: 120, max: 230 },
  currentWeightKg: { min: 30, max: 250 },
  targetWeightKg: { min: 30, max: 250 },
  expectedWeeks: { min: 1, max: 104 },
  averageSleepHours: { min: 2, max: 16 },
  weeklyTrainingSessions: { min: 0, max: 14 },
} as const;

export const ACTIVITY_MULTIPLIERS: Readonly<Record<ActivityLevel, number>> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
};

const TDEE_UNCERTAINTY_RATIO = 0.08;
const SAFE_FAT_LOSS_RATE_MIN = 0.005; // 0.5% body weight per week
const SAFE_FAT_LOSS_RATE_MAX = 0.01; // 1.0% body weight per week
const SAFE_MUSCLE_GAIN_RATE_MIN = 0.0025; // 0.25% body weight per week
const SAFE_MUSCLE_GAIN_RATE_MAX = 0.005; // 0.5% body weight per week
const RECOMPOSITION_MIN_WEEKS = 8;
const RECOMPOSITION_MAX_WEEKS = 12;

function isValidNumberInRange(value: number, min: number, max: number): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function roundToNearestTen(value: number): number {
  return Math.round(value / 10) * 10;
}

/**
 * Validates numeric input boundaries deterministically without throwing uncaught exceptions.
 */
export function validateAssessmentInput(
  input: Step1AssessmentInput,
): AssessmentValidationError[] {
  const errors: AssessmentValidationError[] = [];

  if (!isValidNumberInRange(input.age, ASSESSMENT_BOUNDS.age.min, ASSESSMENT_BOUNDS.age.max)) {
    errors.push({
      field: 'age',
      message: `年龄须为 ${ASSESSMENT_BOUNDS.age.min}–${ASSESSMENT_BOUNDS.age.max} 岁之间的有效数值`,
    });
  }

  if (
    !isValidNumberInRange(
      input.heightCm,
      ASSESSMENT_BOUNDS.heightCm.min,
      ASSESSMENT_BOUNDS.heightCm.max,
    )
  ) {
    errors.push({
      field: 'heightCm',
      message: `身高须为 ${ASSESSMENT_BOUNDS.heightCm.min}–${ASSESSMENT_BOUNDS.heightCm.max} cm 之间的有效数值`,
    });
  }

  if (
    !isValidNumberInRange(
      input.currentWeightKg,
      ASSESSMENT_BOUNDS.currentWeightKg.min,
      ASSESSMENT_BOUNDS.currentWeightKg.max,
    )
  ) {
    errors.push({
      field: 'currentWeightKg',
      message: `当前体重须为 ${ASSESSMENT_BOUNDS.currentWeightKg.min}–${ASSESSMENT_BOUNDS.currentWeightKg.max} kg 之间的有效数值`,
    });
  }

  if (
    !isValidNumberInRange(
      input.targetWeightKg,
      ASSESSMENT_BOUNDS.targetWeightKg.min,
      ASSESSMENT_BOUNDS.targetWeightKg.max,
    )
  ) {
    errors.push({
      field: 'targetWeightKg',
      message: `目标体重须为 ${ASSESSMENT_BOUNDS.targetWeightKg.min}–${ASSESSMENT_BOUNDS.targetWeightKg.max} kg 之间的有效数值`,
    });
  }

  if (
    !isValidNumberInRange(
      input.expectedWeeks,
      ASSESSMENT_BOUNDS.expectedWeeks.min,
      ASSESSMENT_BOUNDS.expectedWeeks.max,
    )
  ) {
    errors.push({
      field: 'expectedWeeks',
      message: `期望达成周数须为 ${ASSESSMENT_BOUNDS.expectedWeeks.min}–${ASSESSMENT_BOUNDS.expectedWeeks.max} 周之间的有效数值`,
    });
  }

  if (
    !isValidNumberInRange(
      input.averageSleepHours,
      ASSESSMENT_BOUNDS.averageSleepHours.min,
      ASSESSMENT_BOUNDS.averageSleepHours.max,
    )
  ) {
    errors.push({
      field: 'averageSleepHours',
      message: `平均睡眠时长须为 ${ASSESSMENT_BOUNDS.averageSleepHours.min}–${ASSESSMENT_BOUNDS.averageSleepHours.max} 小时之间的有效数值`,
    });
  }

  if (
    !isValidNumberInRange(
      input.weeklyTrainingSessions,
      ASSESSMENT_BOUNDS.weeklyTrainingSessions.min,
      ASSESSMENT_BOUNDS.weeklyTrainingSessions.max,
    )
  ) {
    errors.push({
      field: 'weeklyTrainingSessions',
      message: `每周训练次数须为 ${ASSESSMENT_BOUNDS.weeklyTrainingSessions.min}–${ASSESSMENT_BOUNDS.weeklyTrainingSessions.max} 次之间的有效数值`,
    });
  }

  return errors;
}

/**
 * Calculates Basal Metabolic Rate (BMR) via Mifflin-St Jeor equation.
 */
export function calculateMifflinStJeorBmr(
  sex: BiologicalSex,
  weightKg: number,
  heightCm: number,
  age: number,
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

/**
 * Computes TDEE reference interval (±8% around center estimate, rounded to nearest 10 kcal).
 */
export function calculateTdeeRange(
  bmrRaw: number,
  activityLevel: ActivityLevel,
): { centerKcal: number; rangeKcal: NumericRange } {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  const centerRaw = bmrRaw * multiplier;
  return {
    centerKcal: Math.round(centerRaw),
    rangeKcal: {
      min: roundToNearestTen(centerRaw * (1 - TDEE_UNCERTAINTY_RATIO)),
      max: roundToNearestTen(centerRaw * (1 + TDEE_UNCERTAINTY_RATIO)),
    },
  };
}

function evaluateGoalFeasibility(
  currentWeightKg: number,
  targetWeightKg: number,
  expectedWeeks: number,
): {
  goalDirection: GoalDirection;
  weightDeltaKg: number;
  recommendedWeeksRange: NumericRange;
  expectationStatus: ExpectationStatus;
  paceDeviationRatio: number;
  speedOvershootPercent: number;
  expectationSummary: string;
} {
  const rawDelta = targetWeightKg - currentWeightKg;
  const weightDeltaKg = Number(rawDelta.toFixed(1));

  if (targetWeightKg < currentWeightKg) {
    const lossKg = currentWeightKg - targetWeightKg;
    const maxSafeWeeklyLoss = currentWeightKg * SAFE_FAT_LOSS_RATE_MAX;
    const minSafeWeeklyLoss = currentWeightKg * SAFE_FAT_LOSS_RATE_MIN;

    const minRecommendedWeeks = Math.max(1, Math.ceil(lossKg / maxSafeWeeklyLoss));
    const maxRecommendedWeeks = Math.max(
      minRecommendedWeeks,
      Math.ceil(lossKg / minSafeWeeklyLoss),
    );

    if (expectedWeeks < minRecommendedWeeks) {
      const paceDeviationRatio = Number(
        ((minRecommendedWeeks - expectedWeeks) / minRecommendedWeeks).toFixed(4),
      );
      const speedOvershootPercent = Math.round(
        (minRecommendedWeeks / expectedWeeks - 1) * 100,
      );
      const shortenPercent = Math.round(paceDeviationRatio * 100);
      return {
        goalDirection: 'fat_loss',
        weightDeltaKg,
        recommendedWeeksRange: {
          min: minRecommendedWeeks,
          max: maxRecommendedWeeks,
        },
        expectationStatus: 'unrealistic_fast',
        paceDeviationRatio,
        speedOvershootPercent,
        expectationSummary: `期望周期（${expectedWeeks} 周）较生理安全减重下限（${minRecommendedWeeks}–${maxRecommendedWeeks} 周，按每周体重 0.5%–1.0% 推算）缩短约 ${shortenPercent}%（速率超出安全上限约 ${speedOvershootPercent}%），存在肌肉流失、代谢代偿与停训反弹高风险，建议将预期周期重新校准至科学区间。`,
      };
    }

    return {
      goalDirection: 'fat_loss',
      weightDeltaKg,
      recommendedWeeksRange: {
        min: minRecommendedWeeks,
        max: maxRecommendedWeeks,
      },
      expectationStatus: 'realistic',
      paceDeviationRatio: 0,
      speedOvershootPercent: 0,
      expectationSummary: `期望周期（${expectedWeeks} 周）处于科学减脂建议下限之内（参考区间 ${minRecommendedWeeks}–${maxRecommendedWeeks} 周），可在保障瘦体重与日常精力前提下稳步推进。`,
    };
  }

  if (targetWeightKg > currentWeightKg) {
    const gainKg = targetWeightKg - currentWeightKg;
    const maxSafeWeeklyGain = currentWeightKg * SAFE_MUSCLE_GAIN_RATE_MAX;
    const minSafeWeeklyGain = currentWeightKg * SAFE_MUSCLE_GAIN_RATE_MIN;

    const minRecommendedWeeks = Math.max(1, Math.ceil(gainKg / maxSafeWeeklyGain));
    const maxRecommendedWeeks = Math.max(
      minRecommendedWeeks,
      Math.ceil(gainKg / minSafeWeeklyGain),
    );

    if (expectedWeeks < minRecommendedWeeks) {
      const paceDeviationRatio = Number(
        ((minRecommendedWeeks - expectedWeeks) / minRecommendedWeeks).toFixed(4),
      );
      const speedOvershootPercent = Math.round(
        (minRecommendedWeeks / expectedWeeks - 1) * 100,
      );
      const shortenPercent = Math.round(paceDeviationRatio * 100);
      return {
        goalDirection: 'muscle_gain',
        weightDeltaKg,
        recommendedWeeksRange: {
          min: minRecommendedWeeks,
          max: maxRecommendedWeeks,
        },
        expectationStatus: 'unrealistic_fast',
        paceDeviationRatio,
        speedOvershootPercent,
        expectationSummary: `期望增重周期（${expectedWeeks} 周）较干净增肌参考下限（${minRecommendedWeeks}–${maxRecommendedWeeks} 周，按每周体重 0.25%–0.5% 推算）缩短约 ${shortenPercent}%（速率超出参考上限约 ${speedOvershootPercent}%），过快增重易导致脂肪比例大幅上升而非纯肌肉增长，建议拉长周期循序渐进。`,
      };
    }

    return {
      goalDirection: 'muscle_gain',
      weightDeltaKg,
      recommendedWeeksRange: {
        min: minRecommendedWeeks,
        max: maxRecommendedWeeks,
      },
      expectationStatus: 'realistic',
      paceDeviationRatio: 0,
      speedOvershootPercent: 0,
      expectationSummary: `期望增肌周期（${expectedWeeks} 周）符合循序渐进的体重增长规律（参考区间 ${minRecommendedWeeks}–${maxRecommendedWeeks} 周），有利于控制体脂增幅并提升瘦体重质量。`,
    };
  }

  // targetWeightKg === currentWeightKg: body recomposition / physique sculpting
  if (expectedWeeks < RECOMPOSITION_MIN_WEEKS) {
    const paceDeviationRatio = Number(
      ((RECOMPOSITION_MIN_WEEKS - expectedWeeks) / RECOMPOSITION_MIN_WEEKS).toFixed(4),
    );
    const speedOvershootPercent = Math.round(
      (RECOMPOSITION_MIN_WEEKS / expectedWeeks - 1) * 100,
    );
    const shortenPercent = Math.round(paceDeviationRatio * 100);
    return {
      goalDirection: 'recomposition',
      weightDeltaKg: 0,
      recommendedWeeksRange: {
        min: RECOMPOSITION_MIN_WEEKS,
        max: RECOMPOSITION_MAX_WEEKS,
      },
      expectationStatus: 'unrealistic_fast',
      paceDeviationRatio,
      speedOvershootPercent,
      expectationSummary: `体态重塑与身体成分同步优化通常需要至少 ${RECOMPOSITION_MIN_WEEKS}–${RECOMPOSITION_MAX_WEEKS} 周适应期；当前期望（${expectedWeeks} 周）较最低适应周期缩短约 ${shortenPercent}%（提速约 ${speedOvershootPercent}%），短期内难以显现稳定形态改变，建议预留充足周期。`,
    };
  }

  return {
    goalDirection: 'recomposition',
    weightDeltaKg: 0,
    recommendedWeeksRange: {
      min: RECOMPOSITION_MIN_WEEKS,
      max: RECOMPOSITION_MAX_WEEKS,
    },
    expectationStatus: 'realistic',
    paceDeviationRatio: 0,
    speedOvershootPercent: 0,
    expectationSummary: `体态重塑期望周期（${expectedWeeks} 周）满足基础生理适应窗口（参考区间 ${RECOMPOSITION_MIN_WEEKS}–${RECOMPOSITION_MAX_WEEKS} 周），适合以力量渐进超负荷配合蛋白质与睡眠管理稳步改善线条。`,
  };
}

function evaluateExecutionResistance(input: Step1AssessmentInput): {
  resistanceLevel: ResistanceLevel;
  resistanceTags: ResistanceTag[];
} {
  const resistanceTags: ResistanceTag[] = [];
  let resistanceScore = 0;

  if (input.diningOutFrequency === 'almost_daily') {
    resistanceScore += 2;
    resistanceTags.push({
      code: 'high_dining_out',
      label: '极高频外食/应酬（热量与隐性油脂波动大）',
      severity: 'high',
    });
  } else if (input.diningOutFrequency === 'often') {
    resistanceScore += 1;
    resistanceTags.push({
      code: 'high_dining_out',
      label: '高频外食/外卖（营养结构控制难度较高）',
      severity: 'medium',
    });
  }

  if (input.averageSleepHours < 6.5) {
    const severelyShort = input.averageSleepHours < 5.5;
    resistanceScore += severelyShort ? 2 : 1;
    resistanceTags.push({
      code: 'insufficient_sleep',
      label: '平均睡眠少于 6.5 小时（恢复受限且食欲易波动）',
      severity: severelyShort ? 'high' : 'medium',
    });
  }

  if (input.proteinHabit === 'meat_averse_or_difficult') {
    resistanceScore += 1;
    resistanceTags.push({
      code: 'protein_difficulty',
      label: '日常排斥大量吃肉/蛋白摄入困难（易影响瘦体重保护）',
      severity: 'medium',
    });
  }

  if (input.weeklyTrainingSessions < 2) {
    const zeroSessions = input.weeklyTrainingSessions === 0;
    resistanceScore += zeroSessions ? 2 : 1;
    resistanceTags.push({
      code: 'low_training_frequency',
      label: '每周训练少于 2 次（难以形成稳定训练刺激）',
      severity: zeroSessions ? 'high' : 'medium',
    });
  }

  if (input.fitLabCompliance === 'refuse') {
    resistanceTags.push({
      code: 'fitlab_refuse',
      label: '排斥日常数据记录（影响远程精准调控）',
      severity: 'high',
    });
    return {
      resistanceLevel: 'high',
      resistanceTags,
    };
  }

  if (input.fitLabCompliance === 'hesitant') {
    resistanceScore += 1;
    resistanceTags.push({
      code: 'fitlab_hesitant',
      label: '对贝果 FitLab 日常记录存在顾虑（需提前建立配合习惯）',
      severity: 'medium',
    });
  }

  const resistanceLevel: ResistanceLevel =
    resistanceScore >= 3 ? 'high' : resistanceScore >= 1 ? 'medium' : 'low';

  return {
    resistanceLevel,
    resistanceTags,
  };
}

/**
 * Audits physiological feasibility, TDEE reference interval, and execution resistance.
 * Never outputs gram-level meal prescriptions and never throws uncaught exceptions on bad inputs.
 */
export function auditStep1Assessment(
  input: Step1AssessmentInput,
): AssessmentAuditResult {
  const errors = validateAssessmentInput(input);
  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const bmrRaw = calculateMifflinStJeorBmr(
    input.sex,
    input.currentWeightKg,
    input.heightCm,
    input.age,
  );
  const { centerKcal, rangeKcal } = calculateTdeeRange(
    bmrRaw,
    input.activityLevel,
  );
  const feasibility = evaluateGoalFeasibility(
    input.currentWeightKg,
    input.targetWeightKg,
    input.expectedWeeks,
  );
  const resistance = evaluateExecutionResistance(input);

  return {
    ok: true,
    report: {
      bmrKcal: Math.round(bmrRaw),
      tdeeCenterKcal: centerKcal,
      tdeeRangeKcal: rangeKcal,
      goalDirection: feasibility.goalDirection,
      weightDeltaKg: feasibility.weightDeltaKg,
      recommendedWeeksRange: feasibility.recommendedWeeksRange,
      expectationStatus: feasibility.expectationStatus,
      paceDeviationRatio: feasibility.paceDeviationRatio,
      speedOvershootPercent: feasibility.speedOvershootPercent,
      expectationSummary: feasibility.expectationSummary,
      resistanceLevel: resistance.resistanceLevel,
      resistanceTags: resistance.resistanceTags,
    },
  };
}
