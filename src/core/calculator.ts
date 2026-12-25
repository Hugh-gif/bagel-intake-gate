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
      message: `年龄请填 ${ASSESSMENT_BOUNDS.age.min}–${ASSESSMENT_BOUNDS.age.max} 岁之间的数字`,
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
      message: `身高请填 ${ASSESSMENT_BOUNDS.heightCm.min}–${ASSESSMENT_BOUNDS.heightCm.max} 厘米之间的数字`,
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
      message: `当前体重请填 ${ASSESSMENT_BOUNDS.currentWeightKg.min}–${ASSESSMENT_BOUNDS.currentWeightKg.max} 公斤之间的数字`,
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
      message: `目标体重请填 ${ASSESSMENT_BOUNDS.targetWeightKg.min}–${ASSESSMENT_BOUNDS.targetWeightKg.max} 公斤之间的数字`,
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
      message: `计划用时请填 ${ASSESSMENT_BOUNDS.expectedWeeks.min}–${ASSESSMENT_BOUNDS.expectedWeeks.max} 周之间的数字`,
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
      message: `平时睡眠请填 ${ASSESSMENT_BOUNDS.averageSleepHours.min}–${ASSESSMENT_BOUNDS.averageSleepHours.max} 小时之间的数字`,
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
      message: `每周训练次数请填 ${ASSESSMENT_BOUNDS.weeklyTrainingSessions.min}–${ASSESSMENT_BOUNDS.weeklyTrainingSessions.max} 次之间的数字`,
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
 * Computes daily calorie expenditure reference interval (±8% around center estimate, rounded to nearest 10).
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
        expectationSummary: `时间定得偏紧了（期望 ${expectedWeeks} 周，比稳妥下限缩短约 ${shortenPercent}%，掉秤节奏超标约 ${speedOvershootPercent}%）。按身体正常规律，建议留出 ${minRecommendedWeeks} ~ ${maxRecommendedWeeks} 周更稳妥；掉秤太猛很容易掉肌肉、没精神或者很快反弹，后面我们可以当面聊聊怎么定更合适。`,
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
      expectationSummary: `期望的 ${expectedWeeks} 周在稳妥范围内（建议 ${minRecommendedWeeks} ~ ${maxRecommendedWeeks} 周），照着这个节奏稳扎稳打，既能好好减脂，也能保住力气、不容易反弹。`,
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
        expectationSummary: `增重时间定得偏紧了（期望 ${expectedWeeks} 周，比稳妥下限缩短约 ${shortenPercent}%，节奏偏快约 ${speedOvershootPercent}%）。按身体正常涨肌肉的规律，建议留出 ${minRecommendedWeeks} ~ ${maxRecommendedWeeks} 周更稳妥；吃得太急涨太快，多出来的往往大部分是脂肪，后面我们可以当面聊聊怎么定更合适。`,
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
      expectationSummary: `期望的 ${expectedWeeks} 周节奏比较稳妥（建议 ${minRecommendedWeeks} ~ ${maxRecommendedWeeks} 周），有利于慢慢把肌肉练扎实，同时少长多余脂肪。`,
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
      expectationSummary: `体重基本不变、想把线条练紧致通常需要留出 ${RECOMPOSITION_MIN_WEEKS} ~ ${RECOMPOSITION_MAX_WEEKS} 周才能看出明显变化；目前期望的 ${expectedWeeks} 周偏紧了（缩短约 ${shortenPercent}%，节奏偏快约 ${speedOvershootPercent}%），建议多留一点耐心和时间。`,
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
    expectationSummary: `期望的 ${expectedWeeks} 周足够身体慢慢适应和变化（建议 ${RECOMPOSITION_MIN_WEEKS} ~ ${RECOMPOSITION_MAX_WEEKS} 周），规律练力量、吃够蛋白质再睡好觉，身材线条会一步步变紧致。`,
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
      label: '几乎顿顿外食或应酬（饭菜油盐和热量波动比较大）',
      severity: 'high',
    });
  } else if (input.diningOutFrequency === 'often') {
    resistanceScore += 1;
    resistanceTags.push({
      code: 'high_dining_out',
      label: '经常外食或应酬',
      severity: 'medium',
    });
  }

  if (input.averageSleepHours < 6.5) {
    const severelyShort = input.averageSleepHours < 5.5;
    resistanceScore += severelyShort ? 2 : 1;
    resistanceTags.push({
      code: 'insufficient_sleep',
      label: '平时睡得偏少（不到 6.5 小时）',
      severity: severelyShort ? 'high' : 'medium',
    });
  }

  if (input.proteinHabit === 'meat_averse_or_difficult') {
    resistanceScore += 1;
    resistanceTags.push({
      code: 'protein_difficulty',
      label: '不太爱吃肉（蛋白质容易不够）',
      severity: 'medium',
    });
  }

  if (input.weeklyTrainingSessions < 2) {
    const zeroSessions = input.weeklyTrainingSessions === 0;
    resistanceScore += zeroSessions ? 2 : 1;
    resistanceTags.push({
      code: 'low_training_frequency',
      label: '每周能练的次数不到 2 次（节奏容易断档）',
      severity: zeroSessions ? 'high' : 'medium',
    });
  }

  if (input.fitLabCompliance === 'refuse') {
    resistanceTags.push({
      code: 'fitlab_refuse',
      label: '排斥记录日常饮食体重（教练很难帮你精细调整）',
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
      label: '忙起来怕忘记每天记饮食体重（前期可以从简单记法开始）',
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
 * Evaluates daily calorie reference range, timeline feasibility, and everyday habit friction.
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
