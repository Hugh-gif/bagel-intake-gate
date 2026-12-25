import { describe, expect, it } from 'vitest';
import {
  auditStep1Assessment,
  type Step1AssessmentInput,
  type Step2GateInput,
} from '../core';
import {
  NO_CHRONIC_JOINT_FALLBACK,
  POSTER_DISCLAIMER,
  POSTER_LOGICAL_WIDTH,
  buildPosterRenderModel,
  formatPosterTimestamp,
  measurePosterLayout,
  wrapTextLines,
} from './PosterCanvasRenderer';

// Deterministic monospace-like width estimator for Node test environment:
// ASCII chars count as 9px, CJK / full-width chars count as 16px.
function estimateWidth(text: string): number {
  let width = 0;
  for (const ch of Array.from(text)) {
    const cp = ch.codePointAt(0) ?? 0;
    width += cp <= 0x7f ? 9 : 16;
  }
  return width;
}

function makeStep1(
  overrides: Partial<Step1AssessmentInput> = {},
): Step1AssessmentInput {
  return {
    clientName: '林致远',
    serviceMode: 'offline_1v1',
    sex: 'male',
    age: 30,
    heightCm: 175,
    currentWeightKg: 80,
    visualBodyFatRange: 'male_21_25',
    targetWeightKg: 68,
    expectedWeeks: 3,
    weeklyTrainingSessions: 3,
    averageSleepHours: 6,
    activityLevel: 'sedentary',
    diningOutFrequency: 'often',
    proteinHabit: 'meat_averse_or_difficult',
    fitLabCompliance: 'willing',
    ...overrides,
  };
}

function makeClearedStep2(
  overrides: Partial<Step2GateInput> = {},
): Step2GateInput {
  return {
    parqAnswers: {
      q1: false,
      q2: false,
      q3: false,
      q4: false,
      q5: false,
      q6: false,
      q7: false,
    },
    chronicJointAreas: [],
    chronicJointNotes: '',
    acceptedClauses: {
      c1: true,
      c2: true,
      c3: true,
      c4: true,
      c5: true,
    },
    ...overrides,
  };
}

describe('PosterCanvasRenderer — pure text wrapping, poster model & layout geometry', () => {
  it('wraps mixed CJK and ASCII text cleanly within maxWidth without losing content', () => {
    const sample =
      '约课确认后如需取消或改期，须至少提前 6 小时告知；PAR-Q+ 7 项筛查与 BG-8F3A2C19 摘要码均在本地生成。';
    const maxWidth = 180;
    const lines = wrapTextLines(sample, maxWidth, estimateWidth);

    expect(lines.length).toBeGreaterThan(2);
    for (const line of lines) {
      expect(estimateWidth(line)).toBeLessThanOrEqual(maxWidth);
    }

    // Verify lossless reconstruction ignoring whitespace trimmed at line breaks
    expect(lines.join('').replace(/\s+/g, '')).toBe(sample.replace(/\s+/g, ''));
  });

  it('preserves explicit newlines and splits ultra-long tokens without infinite looping', () => {
    const withNewlines = '第一行内容\n\n第三行内容';
    const newlineLines = wrapTextLines(withNewlines, 400, estimateWidth);
    expect(newlineLines).toEqual(['第一行内容', '', '第三行内容']);

    const ultraLongToken = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const splitLines = wrapTextLines(ultraLongToken, 90, estimateWidth);
    expect(splitLines.length).toBeGreaterThan(3);
    for (const line of splitLines) {
      expect(estimateWidth(line)).toBeLessThanOrEqual(90);
    }
    expect(splitLines.join('')).toBe(ultraLongToken);
  });

  it('builds complete 4-zone render model with unrealistic_fast flag, 5 agreed clauses, digest & fallback joint text', () => {
    const step1 = makeStep1();
    const audit = auditStep1Assessment(step1);
    expect(audit.ok).toBe(true);
    if (!audit.ok) return;

    const model = buildPosterRenderModel({
      mode: 'offline_1v1',
      step1,
      step2: makeClearedStep2(),
      report: audit.report,
      timestampISO: '2026-12-25T13:25:00.000Z',
    });

    expect(model.brandTitle).toBe('姜贝果 · 私教课前评估与说明');
    expect(model.modeBadge).toBe('线下 1v1 私教');
    expect(model.digestCode).toMatch(/^BG-[0-9A-F]{8}$/);
    expect(model.formattedTime).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    expect(model.expectationStatus).toBe('unrealistic_fast');
    expect(model.expectationHeadline).toContain('预期过快');
    expect(model.parqSummaryLine).toContain('7/7 否');
    expect(model.jointAreasText).toBe(NO_CHRONIC_JOINT_FALLBACK);
    expect(model.clauses).toHaveLength(5);
    for (const clause of model.clauses) {
      expect(clause.header.startsWith('[已阅读并同意]')).toBe(true);
      expect(clause.content.length).toBeGreaterThan(40);
    }
    expect(model.disclaimer).toBe(POSTER_DISCLAIMER);
  });

  it('switches clauses for online_monthly mode and rejects blocked PAR-Q+ or unchecked clauses', () => {
    const step1 = makeStep1({ serviceMode: 'online_monthly', expectedWeeks: 18 });
    const audit = auditStep1Assessment(step1);
    expect(audit.ok).toBe(true);
    if (!audit.ok) return;

    const onlineModel = buildPosterRenderModel({
      mode: 'online_monthly',
      step1,
      step2: makeClearedStep2({
        chronicJointAreas: ['knee', 'lumbar_spine'],
        chronicJointNotes: '久坐腰肌略紧',
      }),
      report: audit.report,
      timestampISO: '2026-12-25T13:30:00.000Z',
    });

    expect(onlineModel.modeBadge).toBe('线上月度定制指导');
    expect(onlineModel.clauses[0]?.header).toContain('线上沟通与反馈时效');
    expect(onlineModel.clauses[1]?.header).toContain('服务周期与冻结边界');
    expect(onlineModel.jointAreasText).toBe('膝关节、胸腰椎 / 下背');
    expect(onlineModel.jointNotesText).toBe('久坐腰肌略紧');

    // Blocked by PAR-Q+ medical_hold
    expect(() =>
      buildPosterRenderModel({
        mode: 'online_monthly',
        step1,
        step2: makeClearedStep2({
          parqAnswers: {
            q1: true,
            q2: false,
            q3: false,
            q4: false,
            q5: false,
            q6: false,
            q7: false,
          },
        }),
        report: audit.report,
        timestampISO: '2026-12-25T13:30:00.000Z',
      }),
    ).toThrow(/PAR-Q\+/);

    // Blocked by unchecked clause
    expect(() =>
      buildPosterRenderModel({
        mode: 'online_monthly',
        step1,
        step2: makeClearedStep2({
          acceptedClauses: { c1: false, c2: true, c3: true, c4: true, c5: true },
        }),
        report: audit.report,
        timestampISO: '2026-12-25T13:30:00.000Z',
      }),
    ).toThrow(/5 service clauses/);
  });

  it('computes dynamic total layout height that grows cleanly when notes and tags are present', () => {
    const step1 = makeStep1();
    const audit = auditStep1Assessment(step1);
    expect(audit.ok).toBe(true);
    if (!audit.ok) return;

    const compactModel = buildPosterRenderModel({
      mode: 'offline_1v1',
      step1,
      step2: makeClearedStep2(),
      report: audit.report,
      timestampISO: '2026-12-25T13:25:00.000Z',
    });

    const richModel = buildPosterRenderModel({
      mode: 'offline_1v1',
      step1,
      step2: makeClearedStep2({
        chronicJointAreas: ['cervical_spine', 'shoulder', 'lumbar_spine', 'knee'],
        chronicJointNotes:
          '左肩外展偶发弹响，久坐后下背略酸胀，既往右踝扭伤恢复良好，大重量深蹲时需教练协助观察膝盖内扣。',
      }),
      report: audit.report,
      timestampISO: '2026-12-25T13:25:00.000Z',
    });

    const measureProvider = (_font: string, text: string) => estimateWidth(text);
    const compactLayout = measurePosterLayout(compactModel, measureProvider);
    const richLayout = measurePosterLayout(richModel, measureProvider);

    expect(compactLayout.logicalWidth).toBe(POSTER_LOGICAL_WIDTH);
    expect(compactLayout.totalHeight).toBeGreaterThan(1500);
    expect(richLayout.totalHeight).toBeGreaterThan(compactLayout.totalHeight);
    expect(formatPosterTimestamp('invalid-date')).toBe('invalid-date');
  });
});
