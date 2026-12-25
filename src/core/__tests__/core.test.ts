import { describe, expect, it } from 'vitest';
import {
  PARQ_QUESTIONS,
  areAllClausesAccepted,
  auditStep1Assessment,
  calculateMifflinStJeorBmr,
  calculateTdeeRange,
  createInitialClauseAcceptance,
  evaluateParq,
  fnv1a32Hex,
  generateVerificationDigest,
  getClausesByMode,
  type DigestPayload,
  type ParqQuestionId,
  type Step1AssessmentInput,
  type Step2GateInput,
} from '../index';

function createBaseStep1(
  overrides: Partial<Step1AssessmentInput> = {},
): Step1AssessmentInput {
  return {
    clientName: '林测试',
    serviceMode: 'offline_1v1',
    sex: 'male',
    age: 30,
    heightCm: 175,
    currentWeightKg: 80,
    visualBodyFatRange: 'male_21_25',
    targetWeightKg: 72,
    expectedWeeks: 14,
    weeklyTrainingSessions: 3,
    averageSleepHours: 7.5,
    activityLevel: 'lightly_active',
    diningOutFrequency: 'rarely',
    proteinHabit: 'adequate',
    fitLabCompliance: 'willing',
    ...overrides,
  };
}

function createClearedParqAnswers(): Record<ParqQuestionId, boolean> {
  return {
    q1: false,
    q2: false,
    q3: false,
    q4: false,
    q5: false,
    q6: false,
    q7: false,
  };
}

function createAllAcceptedClauses(): Record<'c1' | 'c2' | 'c3' | 'c4' | 'c5', boolean> {
  return {
    c1: true,
    c2: true,
    c3: true,
    c4: true,
    c5: true,
  };
}

function createBaseStep2(
  overrides: Partial<Step2GateInput> = {},
): Step2GateInput {
  return {
    parqAnswers: createClearedParqAnswers(),
    chronicJointAreas: ['knee'],
    chronicJointNotes: '右膝偶发深蹲弹响，无急性疼痛',
    acceptedClauses: createAllAcceptedClauses(),
    ...overrides,
  };
}

describe('calculator — physiological feasibility, BMR/TDEE, validation & execution resistance', () => {
  it('computes Mifflin-St Jeor BMR and ±8% TDEE reference interval rounded to nearest 10 kcal', () => {
    const maleBmr = calculateMifflinStJeorBmr('male', 80, 175, 30);
    // 10*80 + 6.25*175 - 5*30 + 5 = 800 + 1093.75 - 150 + 5 = 1748.75
    expect(maleBmr).toBeCloseTo(1748.75, 4);

    const femaleBmr = calculateMifflinStJeorBmr('female', 60, 165, 28);
    // 10*60 + 6.25*165 - 5*28 - 161 = 600 + 1031.25 - 140 - 161 = 1330.25
    expect(femaleBmr).toBeCloseTo(1330.25, 4);

    const tdee = calculateTdeeRange(maleBmr, 'lightly_active');
    // centerRaw = 1748.75 * 1.375 = 2404.53125 -> min 2212.17 -> 2210, max 2596.89 -> 2600
    expect(tdee.centerKcal).toBe(2405);
    expect(tdee.rangeKcal).toEqual({ min: 2210, max: 2600 });
    expect(tdee.rangeKcal.min % 10).toBe(0);
    expect(tdee.rangeKcal.max % 10).toBe(0);
  });

  it('approves realistic fat loss pace and flags extreme crash fat loss (80kg -> 68kg in 3 weeks)', () => {
    const realisticResult = auditStep1Assessment(
      createBaseStep1({
        currentWeightKg: 80,
        targetWeightKg: 72,
        expectedWeeks: 14, // 8kg loss -> safe 10-20 weeks
      }),
    );
    expect(realisticResult.ok).toBe(true);
    if (realisticResult.ok) {
      expect(realisticResult.report.goalDirection).toBe('fat_loss');
      expect(realisticResult.report.weightDeltaKg).toBe(-8);
      expect(realisticResult.report.recommendedWeeksRange).toEqual({ min: 10, max: 20 });
      expect(realisticResult.report.expectationStatus).toBe('realistic');
      expect(realisticResult.report.paceDeviationRatio).toBe(0);
      expect(realisticResult.report.speedOvershootPercent).toBe(0);
    }

    const extremeResult = auditStep1Assessment(
      createBaseStep1({
        currentWeightKg: 80,
        targetWeightKg: 68,
        expectedWeeks: 3, // 12kg loss -> safe 15-30 weeks
      }),
    );
    expect(extremeResult.ok).toBe(true);
    if (extremeResult.ok) {
      expect(extremeResult.report.goalDirection).toBe('fat_loss');
      expect(extremeResult.report.weightDeltaKg).toBe(-12);
      expect(extremeResult.report.recommendedWeeksRange).toEqual({ min: 15, max: 30 });
      expect(extremeResult.report.expectationStatus).toBe('unrealistic_fast');
      expect(extremeResult.report.paceDeviationRatio).toBeCloseTo(0.8, 4);
      expect(extremeResult.report.speedOvershootPercent).toBe(400);
      expect(extremeResult.report.expectationSummary).toContain('80%');
      expect(extremeResult.report.expectationSummary).toContain('400%');
    }
  });

  it('audits muscle gain and body recomposition minimum adaptation timelines', () => {
    const fastGain = auditStep1Assessment(
      createBaseStep1({
        currentWeightKg: 60,
        targetWeightKg: 66, // +6kg -> safe 20-40 weeks
        expectedWeeks: 8,
      }),
    );
    expect(fastGain.ok).toBe(true);
    if (fastGain.ok) {
      expect(fastGain.report.goalDirection).toBe('muscle_gain');
      expect(fastGain.report.recommendedWeeksRange).toEqual({ min: 20, max: 40 });
      expect(fastGain.report.expectationStatus).toBe('unrealistic_fast');
      expect(fastGain.report.paceDeviationRatio).toBeGreaterThan(0);
    }

    const shortRecomp = auditStep1Assessment(
      createBaseStep1({
        currentWeightKg: 65,
        targetWeightKg: 65,
        expectedWeeks: 4,
      }),
    );
    expect(shortRecomp.ok).toBe(true);
    if (shortRecomp.ok) {
      expect(shortRecomp.report.goalDirection).toBe('recomposition');
      expect(shortRecomp.report.recommendedWeeksRange).toEqual({ min: 8, max: 12 });
      expect(shortRecomp.report.expectationStatus).toBe('unrealistic_fast');
    }

    const realisticRecomp = auditStep1Assessment(
      createBaseStep1({
        currentWeightKg: 65,
        targetWeightKg: 65,
        expectedWeeks: 10,
      }),
    );
    expect(realisticRecomp.ok).toBe(true);
    if (realisticRecomp.ok) {
      expect(realisticRecomp.report.goalDirection).toBe('recomposition');
      expect(realisticRecomp.report.expectationStatus).toBe('realistic');
    }
  });

  it('safely intercepts invalid numeric inputs (negative, NaN, Infinity, out-of-bounds) without throwing', () => {
    const badInput = createBaseStep1({
      age: -5,
      heightCm: Number.NaN,
      currentWeightKg: 320,
      targetWeightKg: 10,
      expectedWeeks: 0,
      averageSleepHours: Number.POSITIVE_INFINITY,
      weeklyTrainingSessions: -1,
    });

    const result = auditStep1Assessment(badInput);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const fields = result.errors.map((e) => e.field);
      expect(fields).toEqual(
        expect.arrayContaining([
          'age',
          'heightCm',
          'currentWeightKg',
          'targetWeightKg',
          'expectedWeeks',
          'averageSleepHours',
          'weeklyTrainingSessions',
        ]),
      );
      expect(result.errors).toHaveLength(7);
    }

    const upperBoundViolations = auditStep1Assessment(
      createBaseStep1({
        age: 85,
        heightCm: 245,
        expectedWeeks: 120,
        averageSleepHours: 18,
      }),
    );
    expect(upperBoundViolations.ok).toBe(false);
    if (!upperBoundViolations.ok) {
      expect(upperBoundViolations.errors.map((e) => e.field)).toEqual(
        expect.arrayContaining(['age', 'heightCm', 'expectedWeeks', 'averageSleepHours']),
      );
    }
  });

  it('escalates resistance directly to high with warning tag when FitLab compliance is refuse', () => {
    const idealLow = auditStep1Assessment(
      createBaseStep1({
        diningOutFrequency: 'rarely',
        averageSleepHours: 8,
        proteinHabit: 'adequate',
        weeklyTrainingSessions: 4,
        fitLabCompliance: 'willing',
      }),
    );
    expect(idealLow.ok).toBe(true);
    if (idealLow.ok) {
      expect(idealLow.report.resistanceLevel).toBe('low');
      expect(idealLow.report.resistanceTags).toHaveLength(0);
    }

    const hesitantMedium = auditStep1Assessment(
      createBaseStep1({
        diningOutFrequency: 'rarely',
        averageSleepHours: 8,
        proteinHabit: 'adequate',
        weeklyTrainingSessions: 4,
        fitLabCompliance: 'hesitant',
      }),
    );
    expect(hesitantMedium.ok).toBe(true);
    if (hesitantMedium.ok) {
      expect(hesitantMedium.report.resistanceLevel).toBe('medium');
      expect(hesitantMedium.report.resistanceTags.map((t) => t.code)).toContain(
        'fitlab_hesitant',
      );
    }

    const refuseHigh = auditStep1Assessment(
      createBaseStep1({
        diningOutFrequency: 'rarely',
        averageSleepHours: 8,
        proteinHabit: 'adequate',
        weeklyTrainingSessions: 4,
        fitLabCompliance: 'refuse',
      }),
    );
    expect(refuseHigh.ok).toBe(true);
    if (refuseHigh.ok) {
      expect(refuseHigh.report.resistanceLevel).toBe('high');
      expect(refuseHigh.report.resistanceTags).toContainEqual({
        code: 'fitlab_refuse',
        label: '排斥日常数据记录（影响远程精准调控）',
        severity: 'high',
      });
    }
  });

  it('aggregates lifestyle resistance tags for dining out, short sleep, protein difficulty, and low training frequency', () => {
    const multiFactor = auditStep1Assessment(
      createBaseStep1({
        diningOutFrequency: 'often',
        averageSleepHours: 6,
        proteinHabit: 'meat_averse_or_difficult',
        weeklyTrainingSessions: 1,
        fitLabCompliance: 'willing',
      }),
    );
    expect(multiFactor.ok).toBe(true);
    if (multiFactor.ok) {
      expect(multiFactor.report.resistanceLevel).toBe('high');
      const codes = multiFactor.report.resistanceTags.map((t) => t.code);
      expect(codes).toEqual(
        expect.arrayContaining([
          'high_dining_out',
          'insufficient_sleep',
          'protein_difficulty',
          'low_training_frequency',
        ]),
      );
    }
  });
});

describe('clauses — dual-mode dynamic clause engine & strict acceptance gate', () => {
  it('switches c1 and c2 accurately between offline_1v1 and online_monthly while keeping c3-c5 common', () => {
    const offline = getClausesByMode('offline_1v1');
    const online = getClausesByMode('online_monthly');

    expect(offline).toHaveLength(5);
    expect(online).toHaveLength(5);

    expect(offline[0]?.id).toBe('c1');
    expect(offline[0]?.title).toBe('排课、改期与迟到规则');
    expect(offline[0]?.modeScope).toBe('offline_1v1');
    expect(offline[0]?.content).toContain('须至少提前 6 小时告知');
    expect(offline[0]?.content).toContain('迟到超过 30 分钟享有最多 2 次包容豁免');

    expect(online[0]?.id).toBe('c1');
    expect(online[0]?.title).toBe('线上沟通与反馈时效');
    expect(online[0]?.modeScope).toBe('online_monthly');
    expect(online[0]?.content).toContain('非紧急医疗情况不设凌晨即时陪聊');

    expect(offline[1]?.id).toBe('c2');
    expect(offline[1]?.title).toBe('课程有效期与停课冻结');
    expect(offline[1]?.modeScope).toBe('offline_1v1');
    expect(offline[1]?.content).toContain('每 12 节课 90 天核算有效期');

    expect(online[1]?.id).toBe('c2');
    expect(online[1]?.title).toBe('服务周期与冻结边界');
    expect(online[1]?.modeScope).toBe('online_monthly');
    expect(online[1]?.content).toContain('按自然月（30 天/期）连续计算');

    // c3, c4, c5 remain identical across both modes
    for (const idx of [2, 3, 4] as const) {
      expect(offline[idx]).toEqual(online[idx]);
      expect(offline[idx]?.modeScope).toBe('common');
    }
  });

  it('rejects incomplete clause acceptance and passes only when all 5 clauses are strictly true', () => {
    const initial = createInitialClauseAcceptance();
    expect(Object.values(initial).every((v) => v === false)).toBe(true);
    expect(areAllClausesAccepted('offline_1v1', initial)).toBe(false);
    expect(areAllClausesAccepted('online_monthly', initial)).toBe(false);

    // 4 out of 5 accepted -> must fail
    const missingOne: Record<string, boolean> = {
      c1: true,
      c2: true,
      c3: true,
      c4: true,
      c5: false,
    };
    expect(areAllClausesAccepted('offline_1v1', missingOne)).toBe(false);

    // Missing key entirely -> must fail
    const omittedKey: Record<string, boolean> = {
      c1: true,
      c2: true,
      c3: true,
      c4: true,
    };
    expect(areAllClausesAccepted('online_monthly', omittedKey)).toBe(false);

    // All 5 explicitly true -> passes for both modes
    const allTrue = createAllAcceptedClauses();
    expect(areAllClausesAccepted('offline_1v1', allTrue)).toBe(true);
    expect(areAllClausesAccepted('online_monthly', allTrue)).toBe(true);
  });
});

describe('parq — PAR-Q+ 7-question clinical single-item veto gate', () => {
  it('defines exactly 7 standard PAR-Q+ questions (q1-q7)', () => {
    expect(PARQ_QUESTIONS).toHaveLength(7);
    expect(PARQ_QUESTIONS.map((q) => q.id)).toEqual([
      'q1',
      'q2',
      'q3',
      'q4',
      'q5',
      'q6',
      'q7',
    ]);
  });

  it('returns cleared only when all 7 questions are explicitly false', () => {
    const result = evaluateParq(createClearedParqAnswers());
    expect(result.status).toBe('cleared');
    expect(result.canGenerateProtocol).toBe(true);
    expect(result.flaggedIds).toEqual([]);
    expect(result.unansweredIds).toEqual([]);
  });

  it('returns incomplete when any question is unanswered and none are true', () => {
    const partial = {
      q1: false,
      q2: false,
      q3: false,
      q4: false,
    };
    const result = evaluateParq(partial);
    expect(result.status).toBe('incomplete');
    expect(result.canGenerateProtocol).toBe(false);
    expect(result.unansweredIds).toEqual(['q5', 'q6', 'q7']);
    expect(result.flaggedIds).toEqual([]);
  });

  it('triggers immediate medical_hold veto whenever ANY single question is true', () => {
    for (const question of PARQ_QUESTIONS) {
      // Case A: 6 false + 1 true
      const answersFull = {
        ...createClearedParqAnswers(),
        [question.id]: true,
      };
      const fullResult = evaluateParq(answersFull);
      expect(fullResult.status).toBe('medical_hold');
      expect(fullResult.canGenerateProtocol).toBe(false);
      expect(fullResult.flaggedIds).toEqual([question.id]);
      expect(fullResult.advisoryMessage).toContain('医生');

      // Case B: single true with remaining questions unanswered -> still immediate medical_hold
      const partialVetoResult = evaluateParq({ [question.id]: true });
      expect(partialVetoResult.status).toBe('medical_hold');
      expect(partialVetoResult.canGenerateProtocol).toBe(false);
      expect(partialVetoResult.flaggedIds).toEqual([question.id]);
    }
  });
});

describe('digest — pure local synchronous FNV-1a 32-bit verification digest', () => {
  it('matches standard FNV-1a 32-bit reference vectors', () => {
    expect(fnv1a32Hex('')).toBe('811C9DC5');
    expect(fnv1a32Hex('foobar')).toBe('BF9CF968');
  });

  it('generates deterministic BG-XXXXXXXX digest for identical inputs regardless of key ordering', () => {
    const payloadA: DigestPayload = {
      mode: 'offline_1v1',
      step1: createBaseStep1(),
      step2: createBaseStep2(),
      timestampISO: '2026-12-25T12:00:00.000Z',
    };

    const payloadB: DigestPayload = {
      timestampISO: '2026-12-25T12:00:00.000Z',
      step2: {
        acceptedClauses: { c5: true, c4: true, c3: true, c2: true, c1: true },
        chronicJointNotes: '右膝偶发深蹲弹响，无急性疼痛',
        chronicJointAreas: ['knee'],
        parqAnswers: {
          q7: false,
          q6: false,
          q5: false,
          q4: false,
          q3: false,
          q2: false,
          q1: false,
        },
      },
      step1: createBaseStep1(),
      mode: 'offline_1v1',
    };

    const digestA = generateVerificationDigest(payloadA);
    const digestB = generateVerificationDigest(payloadB);

    expect(digestA).toMatch(/^BG-[0-9A-F]{8}$/);
    expect(digestA).toBe(digestB);
  });

  it('changes digest whenever any single field is mutated', () => {
    const basePayload: DigestPayload = {
      mode: 'offline_1v1',
      step1: createBaseStep1(),
      step2: createBaseStep2(),
      timestampISO: '2026-12-25T12:00:00.000Z',
    };
    const baseDigest = generateVerificationDigest(basePayload);

    const mutatedPayloads: DigestPayload[] = [
      { ...basePayload, mode: 'online_monthly' },
      { ...basePayload, timestampISO: '2026-12-25T12:00:01.000Z' },
      {
        ...basePayload,
        step1: createBaseStep1({ clientName: '林测试2' }),
      },
      {
        ...basePayload,
        step1: createBaseStep1({ targetWeightKg: 71.5 }),
      },
      {
        ...basePayload,
        step1: createBaseStep1({ expectedWeeks: 15 }),
      },
      {
        ...basePayload,
        step1: createBaseStep1({ fitLabCompliance: 'hesitant' }),
      },
      {
        ...basePayload,
        step2: createBaseStep2({ chronicJointNotes: '右膝偶发深蹲弹响，无急性疼痛。' }),
      },
      {
        ...basePayload,
        step2: createBaseStep2({
          acceptedClauses: { ...createAllAcceptedClauses(), c5: false },
        }),
      },
      {
        ...basePayload,
        step2: createBaseStep2({
          parqAnswers: { ...createClearedParqAnswers(), q1: true },
        }),
      },
    ];

    for (const mutated of mutatedPayloads) {
      const mutatedDigest = generateVerificationDigest(mutated);
      expect(mutatedDigest).toMatch(/^BG-[0-9A-F]{8}$/);
      expect(mutatedDigest).not.toBe(baseDigest);
    }
  });
});
