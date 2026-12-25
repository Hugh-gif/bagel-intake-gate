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
  formatFileSize,
  formatPosterTimestamp,
  measurePosterLayout,
  wrapTextLines,
} from './PosterCanvasRenderer';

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

describe('PosterCanvasRenderer — plain-Chinese poster model, text wrapping & layout geometry', () => {
  it('wraps mixed CJK and ASCII text cleanly within maxWidth without losing content', () => {
    const sample =
      '约好课后如果要改时间或取消，请至少提前 6 小时说一声；记录编号 BG-8F3A2C19 仅在手机本地生成。';
    const maxWidth = 180;
    const lines = wrapTextLines(sample, maxWidth, estimateWidth);

    expect(lines.length).toBeGreaterThan(2);
    for (const line of lines) {
      expect(estimateWidth(line)).toBeLessThanOrEqual(maxWidth);
    }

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

  it('builds plain-Chinese 4-zone render model with zero forbidden jargon', () => {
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
    expect(model.dailyCalorieRangeText).toContain('千卡');
    expect(model.expectationStatus).toBe('unrealistic_fast');
    expect(model.expectationHeadline).toContain('时间定得偏紧');
    expect(model.resistanceLevelLabel).toBe('挑战比较大');
    expect(model.safetySummaryLine).toContain('全部选「否」');
    expect(model.jointAreasText).toBe(NO_CHRONIC_JOINT_FALLBACK);
    expect(model.clauses).toHaveLength(5);
    for (const clause of model.clauses) {
      expect(clause.header.startsWith('[已阅读并同意]')).toBe(true);
      expect(clause.content.length).toBeGreaterThan(40);
    }
    expect(model.disclaimer).toBe(POSTER_DISCLAIMER);

    // Ensure rendered poster text contains zero banned jargon
    const allPosterText = JSON.stringify(model);
    const bannedJargon =
      /TDEE|BMR|kcal|PAR-Q|宏量营养素|生理可行性|审计|校准|执行阻力|一票否决|临床红线|临床筛查|服务边界|履约|校验摘要码|关闭即焚|静息|慢性关节劳损|申报/;
    expect(allPosterText).not.toMatch(bannedJargon);
  });

  it('switches clauses for online_monthly mode and rejects blocked screening or unchecked clauses', () => {
    const step1 = makeStep1({ serviceMode: 'online_monthly', expectedWeeks: 18 });
    const audit = auditStep1Assessment(step1);
    expect(audit.ok).toBe(true);
    if (!audit.ok) return;

    const onlineModel = buildPosterRenderModel({
      mode: 'online_monthly',
      step1,
      step2: makeClearedStep2({
        chronicJointAreas: ['knee', 'lumbar_spine'],
        chronicJointNotes: '久坐腰有点酸',
      }),
      report: audit.report,
      timestampISO: '2026-12-25T13:30:00.000Z',
    });

    expect(onlineModel.modeBadge).toBe('线上月度定制指导');
    expect(onlineModel.clauses[0]?.header).toContain('平时沟通与回复时间');
    expect(onlineModel.clauses[1]?.header).toContain('服务时长与暂停顺延');
    expect(onlineModel.jointAreasText).toBe('膝盖、腰背 / 下背');
    expect(onlineModel.jointNotesText).toBe('久坐腰有点酸');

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
    ).toThrow(/Health screening not cleared/);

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
    ).toThrow(/5 agreements/);
  });

  it('computes dynamic total layout height and formats file size accurately', () => {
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
          '左肩抬高偶尔会响，久坐后下背略酸胀，以前右脚踝崴过恢复得差不多了，深蹲希望教练帮我多看看姿势。',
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
    expect(formatFileSize(320 * 1024)).toBe('320 KB');
    expect(formatFileSize(1_572_864)).toBe('1.50 MB');
  });
});
