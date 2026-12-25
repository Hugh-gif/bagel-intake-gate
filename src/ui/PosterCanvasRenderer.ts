import {
  areAllClausesAccepted,
  evaluateParq,
  generateVerificationDigest,
  getClausesByMode,
  type ActivityLevel,
  type AssessmentReport,
  type BiologicalSex,
  type ChronicJointArea,
  type DiningOutFrequency,
  type FemaleBodyFatRange,
  type FitLabComplianceLevel,
  type GoalDirection,
  type MaleBodyFatRange,
  type ProteinIntakeHabit,
  type ResistanceLevel,
  type ServiceClause,
  type ServiceMode,
  type Step1AssessmentInput,
  type Step2GateInput,
  type VisualBodyFatRange,
} from '../core';

export const POSTER_LOGICAL_WIDTH = 750;
export const POSTER_SCALE = 2;
export const POSTER_DISCLAIMER =
  '本评估单仅作商业健身训练排课与课前沟通参考，不构成任何临床医疗诊断、药物治疗或医院康复处方。所有数据均在咨询者设备本地生成，未上传任何云端服务器。';
export const NO_CHRONIC_JOINT_FALLBACK = '无既往慢性关节不适申报';

export interface BodyFatOptionMeta<T extends VisualBodyFatRange = VisualBodyFatRange> {
  value: T;
  rangeLabel: string;
  tag: string;
  cue: string;
}

export const MALE_BODY_FAT_OPTIONS: readonly BodyFatOptionMeta<MaleBodyFatRange>[] = [
  {
    value: 'male_under_12',
    rangeLabel: '< 12%',
    tag: '刻画清晰',
    cue: '腹肌块状线条分明，下腹与下背皮脂极薄，四肢可见明显血管纹理。',
  },
  {
    value: 'male_12_15',
    rangeLabel: '12%–15%',
    tag: '轮廓初显',
    cue: '自然光下可见上腹与腹直肌轮廓，腰侧无明显松软赘肉，肌肉分离度较好。',
  },
  {
    value: 'male_16_20',
    rangeLabel: '16%–20%',
    tag: '匀称微肉',
    cue: '整体体态匀称，腹部平坦或发力时微现线条，肚脐周围可捏起薄层皮脂。',
  },
  {
    value: 'male_21_25',
    rangeLabel: '21%–25%',
    tag: '腰腹囤脂',
    cue: '腹部线条被皮脂覆盖，久坐时小腹与侧腰可见较明显褶皱，下颌线略圆润。',
  },
  {
    value: 'male_26_30',
    rangeLabel: '26%–30%',
    tag: '明显圆润',
    cue: '腰围突出明显，胸腹及侧腰脂肪堆积较厚，上肢肌肉轮廓被脂肪包覆。',
  },
  {
    value: 'male_over_30',
    rangeLabel: '> 30%',
    tag: '高体脂基数',
    cue: '躯干与腰腹呈显著向心性脂肪堆积，日常活动易伴随关节与心肺负担。',
  },
];

export const FEMALE_BODY_FAT_OPTIONS: readonly BodyFatOptionMeta<FemaleBodyFatRange>[] = [
  {
    value: 'female_under_20',
    rangeLabel: '< 20%',
    tag: '干练紧致',
    cue: '马甲线与肩臂分离度清晰，腰腹皮脂很薄，属于高频规律训练的偏低体脂态。',
  },
  {
    value: 'female_20_24',
    rangeLabel: '20%–24%',
    tag: '健康流畅',
    cue: '锁骨与腰线清晰，腹部平坦紧致，发力时可见浅马甲线，四肢线条匀称。',
  },
  {
    value: 'female_25_29',
    rangeLabel: '25%–29%',
    tag: '柔和匀称',
    cue: '体态柔和协调，小腹、大臂后侧或大腿根部略有柔软皮脂，腰臀比清晰。',
  },
  {
    value: 'female_30_34',
    rangeLabel: '30%–34%',
    tag: '局部囤脂',
    cue: '腰腹、臀腿外侧或手臂脂肪覆盖较明显，穿贴身衣物时腰腹轮廓略显饱满。',
  },
  {
    value: 'female_35_39',
    rangeLabel: '35%–39%',
    tag: '整体丰满',
    cue: '腰腹与下肢脂肪厚度增加，背部与腋下可见皮脂折痕，肌肉线条不明显。',
  },
  {
    value: 'female_over_40',
    rangeLabel: '> 40%',
    tag: '高体脂基数',
    cue: '全身脂肪占比偏高，腰腹与臀腿负担较重，建议以循序渐进保护关节为先。',
  },
];

export const SERVICE_MODE_LABELS: Readonly<Record<ServiceMode, string>> = {
  offline_1v1: '线下 1v1 私教',
  online_monthly: '线上月度定制指导',
};

export const SEX_LABELS: Readonly<Record<BiologicalSex, string>> = {
  male: '男',
  female: '女',
};

export const ACTIVITY_LEVEL_LABELS: Readonly<Record<ActivityLevel, string>> = {
  sedentary: '久坐办公（日均 < 5,000 步）',
  lightly_active: '轻度活动（日均 5,000–8,000 步）',
  moderately_active: '中度活动（规律步行或体能活动）',
  very_active: '高强度活动（体力工作或高频训练）',
};

export const DINING_OUT_LABELS: Readonly<Record<DiningOutFrequency, string>> = {
  rarely: '极少外食（每周 ≤ 1 次）',
  sometimes: '偶尔外食（每周 2–3 次）',
  often: '高频外食/外卖（每周 4–6 次）',
  almost_daily: '几乎顿顿外食/应酬（每周 ≥ 7 次）',
};

export const PROTEIN_HABIT_LABELS: Readonly<Record<ProteinIntakeHabit, string>> = {
  adequate: '每日规律摄入足量优质蛋白',
  inconsistent: '蛋白摄入波动大、常偏碳水',
  meat_averse_or_difficult: '日常排斥大量吃肉 / 蛋白摄入困难',
};

export const FITLAB_COMPLIANCE_LABELS: Readonly<Record<FitLabComplianceLevel, string>> = {
  willing: '愿意按要求在贝果 FitLab 持续记录',
  hesitant: '略有顾虑，希望先磨合简化记录流程',
  refuse: '排斥日常数据记录（不愿持续填报）',
};

export const CHRONIC_JOINT_LABELS: Readonly<Record<ChronicJointArea, string>> = {
  cervical_spine: '颈椎 / 颈肩',
  shoulder: '肩关节',
  elbow_wrist: '肘关节 / 手腕',
  lumbar_spine: '胸腰椎 / 下背',
  hip: '髋关节',
  knee: '膝关节',
  ankle_foot: '踝关节 / 足底',
};

export const GOAL_DIRECTION_LABELS: Readonly<Record<GoalDirection, string>> = {
  fat_loss: '减脂减重',
  muscle_gain: '增肌增重',
  recomposition: '体态重塑',
};

export const RESISTANCE_LEVEL_LABELS: Readonly<Record<ResistanceLevel, string>> = {
  low: '低阻力',
  medium: '中等阻力',
  high: '高阻力预警',
};

export function getVisualBodyFatLabel(range: VisualBodyFatRange): string {
  const allOptions: readonly BodyFatOptionMeta[] = [
    ...MALE_BODY_FAT_OPTIONS,
    ...FEMALE_BODY_FAT_OPTIONS,
  ];
  const found = allOptions.find((item) => item.value === range);
  return found ? `${found.rangeLabel}（${found.tag}）` : range;
}

export function formatPosterTimestamp(timestampISO: string): string {
  const date = new Date(timestampISO);
  if (Number.isNaN(date.getTime())) {
    return timestampISO.slice(0, 16).replace('T', ' ');
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function formatNumberWithComma(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

export type MeasureTextFn = (text: string) => number;

/**
 * Pure deterministic text wrapping engine supporting CJK characters, ASCII words/numbers,
 * explicit line breaks, and forced long-token splitting without ever losing text or looping.
 */
export function wrapTextLines(
  text: string,
  maxWidth: number,
  measureWidth: MeasureTextFn,
): string[] {
  const safeMaxWidth = Math.max(24, maxWidth);
  const normalized = text.replace(/\r\n/g, '\n');
  if (normalized.length === 0) {
    return [''];
  }

  const paragraphs = normalized.split('\n');
  const resultLines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph.length === 0) {
      resultLines.push('');
      continue;
    }

    // Tokenize into contiguous non-whitespace ASCII/number runs, spaces, or single CJK/symbol code points
    const tokens = paragraph.match(/[A-Za-z0-9._%+\-–/]+|\s+|[\s\S]/gu) ?? [paragraph];
    let currentLine = '';

    for (const token of tokens) {
      // Avoid leading spaces on a newly wrapped line
      if (currentLine.length === 0 && /^\s+$/.test(token)) {
        continue;
      }

      const candidate = currentLine + token;
      if (measureWidth(candidate) <= safeMaxWidth) {
        currentLine = candidate;
        continue;
      }

      if (currentLine.length > 0) {
        resultLines.push(currentLine.trimEnd());
        currentLine = '';
      }

      if (/^\s+$/.test(token)) {
        continue;
      }

      // If single token fits on an empty line, place it directly
      if (measureWidth(token) <= safeMaxWidth) {
        currentLine = token;
        continue;
      }

      // Ultra-long token fallback: split character-by-character safely
      const chars = Array.from(token);
      for (const ch of chars) {
        const nextChunk = currentLine + ch;
        if (currentLine.length > 0 && measureWidth(nextChunk) > safeMaxWidth) {
          resultLines.push(currentLine);
          currentLine = ch;
        } else {
          currentLine = nextChunk;
        }
      }
    }

    if (currentLine.length > 0) {
      resultLines.push(currentLine.trimEnd());
    }
  }

  return resultLines.length > 0 ? resultLines : [''];
}

export interface PosterRenderInput {
  mode: ServiceMode;
  step1: Step1AssessmentInput;
  step2: Step2GateInput;
  report: AssessmentReport;
  timestampISO: string;
}

export interface PosterClauseRecord {
  id: string;
  order: number;
  header: string;
  content: string;
}

export interface PosterRenderModel {
  brandTitle: string;
  brandSubtitle: string;
  mode: ServiceMode;
  modeBadge: string;
  clientName: string;
  timestampISO: string;
  formattedTime: string;
  digestCode: string;
  biometricsSummary: string;
  weightGoalSummary: string;
  bodyFatLabel: string;
  tdeeRangeText: string;
  bmrSubtext: string;
  lifestyleBaseline: string;
  dietBaseline: string;
  expectationStatus: AssessmentReport['expectationStatus'];
  expectationHeadline: string;
  expectationCompareLine: string;
  expectationDetail: string;
  resistanceLevel: ResistanceLevel;
  resistanceLevelLabel: string;
  fitLabComplianceLabel: string;
  resistanceTagLabels: string[];
  parqSummaryLine: string;
  jointAreasText: string;
  jointNotesText: string;
  clauses: PosterClauseRecord[];
  disclaimer: string;
}

/**
 * Builds the validated, display-ready structured model consumed by the Canvas 2D painter.
 * Throws if PAR-Q+ is not cleared or any of the 5 clauses is not accepted.
 */
export function buildPosterRenderModel(input: PosterRenderInput): PosterRenderModel {
  const parqResult = evaluateParq(input.step2.parqAnswers);
  if (!parqResult.canGenerateProtocol) {
    throw new Error(
      `PAR-Q+ screening not cleared (status=${parqResult.status}); poster generation blocked.`,
    );
  }

  if (!areAllClausesAccepted(input.mode, input.step2.acceptedClauses)) {
    throw new Error('All 5 service clauses must be individually accepted before exporting poster.');
  }

  const trimmedName = input.step1.clientName.trim();
  const normalizedStep1: Step1AssessmentInput = {
    ...input.step1,
    serviceMode: input.mode,
    clientName: trimmedName,
  };
  const normalizedStep2: Step2GateInput = {
    ...input.step2,
    chronicJointNotes: input.step2.chronicJointNotes.trim(),
  };

  const digestCode = generateVerificationDigest({
    mode: input.mode,
    step1: normalizedStep1,
    step2: normalizedStep2,
    timestampISO: input.timestampISO,
  });

  const clauses: ServiceClause[] = getClausesByMode(input.mode);
  const deltaSign = input.report.weightDeltaKg > 0 ? '+' : '';
  const deltaText =
    input.report.weightDeltaKg === 0
      ? '维持体重 · 体态重塑'
      : `${deltaSign}${input.report.weightDeltaKg.toFixed(1)} kg · ${GOAL_DIRECTION_LABELS[input.report.goalDirection]}`;

  const jointLabels = normalizedStep2.chronicJointAreas.map(
    (area) => CHRONIC_JOINT_LABELS[area],
  );
  const jointAreasText =
    jointLabels.length > 0 ? jointLabels.join('、') : NO_CHRONIC_JOINT_FALLBACK;

  return {
    brandTitle: '姜贝果 · 私教课前评估与说明',
    brandSubtitle: '课前预期校准 · 运动风险筛查 · 服务边界确认',
    mode: input.mode,
    modeBadge: SERVICE_MODE_LABELS[input.mode],
    clientName: trimmedName || '未署名咨询者',
    timestampISO: input.timestampISO,
    formattedTime: formatPosterTimestamp(input.timestampISO),
    digestCode,
    biometricsSummary: `${SEX_LABELS[normalizedStep1.sex]} · ${normalizedStep1.age} 岁 · ${normalizedStep1.heightCm} cm`,
    weightGoalSummary: `${normalizedStep1.currentWeightKg} kg → ${normalizedStep1.targetWeightKg} kg（${deltaText}）`,
    bodyFatLabel: getVisualBodyFatLabel(normalizedStep1.visualBodyFatRange),
    tdeeRangeText: `${formatNumberWithComma(input.report.tdeeRangeKcal.min)} – ${formatNumberWithComma(input.report.tdeeRangeKcal.max)} kcal / 天`,
    bmrSubtext: `基础代谢参考约 ${formatNumberWithComma(input.report.bmrKcal)} kcal · 仅作排课能量基线`,
    lifestyleBaseline: `${ACTIVITY_LEVEL_LABELS[normalizedStep1.activityLevel]} · 每周训练 ${normalizedStep1.weeklyTrainingSessions} 次 · 睡眠 ${normalizedStep1.averageSleepHours} h/晚`,
    dietBaseline: `外食：${DINING_OUT_LABELS[normalizedStep1.diningOutFrequency]} ｜ 蛋白：${PROTEIN_HABIT_LABELS[normalizedStep1.proteinHabit]}`,
    expectationStatus: input.report.expectationStatus,
    expectationHeadline:
      input.report.expectationStatus === 'unrealistic_fast'
        ? '预期过快 · 需面谈校准'
        : '周期预期符合生理安全窗口',
    expectationCompareLine: `期望周期：${normalizedStep1.expectedWeeks} 周  ｜  科学建议区间：${input.report.recommendedWeeksRange.min}–${input.report.recommendedWeeksRange.max} 周`,
    expectationDetail: input.report.expectationSummary,
    resistanceLevel: input.report.resistanceLevel,
    resistanceLevelLabel: RESISTANCE_LEVEL_LABELS[input.report.resistanceLevel],
    fitLabComplianceLabel: FITLAB_COMPLIANCE_LABELS[normalizedStep1.fitLabCompliance],
    resistanceTagLabels: input.report.resistanceTags.map((t) => t.label),
    parqSummaryLine: 'PAR-Q+ 7 项临床筛查：全部通过（7/7 否）',
    jointAreasText,
    jointNotesText: normalizedStep2.chronicJointNotes,
    clauses: clauses.map((clause, index) => ({
      id: clause.id,
      order: index + 1,
      header: `[已阅读并同意] 0${index + 1} · ${clause.title}`,
      content: clause.content,
    })),
    disclaimer: POSTER_DISCLAIMER,
  };
}

export interface PosterClauseLayout {
  headerLines: string[];
  bodyLines: string[];
  height: number;
}

export interface PosterLayoutMetrics {
  logicalWidth: number;
  outerPad: number;
  cardWidth: number;
  cardInnerPad: number;
  cardInnerWidth: number;
  sectionGap: number;
  headerCardHeight: number;
  summaryCardHeight: number;
  safetyCardHeight: number;
  clausesCardHeight: number;
  disclaimerHeight: number;
  totalHeight: number;
  wrapped: {
    lifestyleLines: string[];
    dietLines: string[];
    expectationDetailLines: string[];
    fitLabLines: string[];
    resistanceTagLines: string[][];
    jointAreasLines: string[];
    jointNotesLines: string[];
    clauseLayouts: PosterClauseLayout[];
    disclaimerLines: string[];
  };
}

export type FontMeasureProvider = (fontSpec: string, text: string) => number;

const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif';
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

const FONTS = {
  brandTitle: `700 30px ${FONT_SANS}`,
  brandSubtitle: `400 16px ${FONT_SANS}`,
  badge: `600 15px ${FONT_SANS}`,
  metaLabel: `400 14px ${FONT_SANS}`,
  metaValue: `600 18px ${FONT_SANS}`,
  digestValue: `700 22px ${FONT_MONO}`,
  sectionTitle: `700 21px ${FONT_SANS}`,
  metricLabel: `400 14px ${FONT_SANS}`,
  metricValue: `600 18px ${FONT_SANS}`,
  metricMono: `700 21px ${FONT_MONO}`,
  bodyRegular: `400 16px ${FONT_SANS}`,
  bodyBold: `600 16px ${FONT_SANS}`,
  bodySmall: `400 14px ${FONT_SANS}`,
  clauseHeader: `700 17px ${FONT_SANS}`,
  clauseBody: `400 15.5px ${FONT_SANS}`,
  disclaimer: `400 14px ${FONT_SANS}`,
} as const;

/**
 * Pass 1: Pure deterministic geometry calculation so the canvas height is allocated exactly once
 * with zero clipping, overlap, or bottom truncation.
 */
export function measurePosterLayout(
  model: PosterRenderModel,
  measure: FontMeasureProvider,
): PosterLayoutMetrics {
  const logicalWidth = POSTER_LOGICAL_WIDTH;
  const outerPad = 32;
  const cardWidth = logicalWidth - outerPad * 2; // 686
  const cardInnerPad = 28;
  const cardInnerWidth = cardWidth - cardInnerPad * 2; // 630
  const sectionGap = 22;

  const measureWith = (fontSpec: string): MeasureTextFn => (text: string) =>
    measure(fontSpec, text);

  // Zone 1: Header card (fixed structured grid)
  const headerCardHeight = 236;

  // Zone 2: Coach intake overview card
  const lifestyleLines = wrapTextLines(
    model.lifestyleBaseline,
    cardInnerWidth - 24,
    measureWith(FONTS.bodySmall),
  );
  const dietLines = wrapTextLines(
    model.dietBaseline,
    cardInnerWidth - 24,
    measureWith(FONTS.bodySmall),
  );
  const expectationDetailLines = wrapTextLines(
    model.expectationDetail,
    cardInnerWidth - 36,
    measureWith(FONTS.bodyRegular),
  );
  const fitLabLines = wrapTextLines(
    `贝果 FitLab 配合表态：${model.fitLabComplianceLabel}`,
    cardInnerWidth - 32,
    measureWith(FONTS.bodySmall),
  );

  const resistanceTagLines =
    model.resistanceTagLabels.length > 0
      ? model.resistanceTagLabels.map((label) =>
          wrapTextLines(`• ${label}`, cardInnerWidth - 36, measureWith(FONTS.bodySmall)),
        )
      : [wrapTextLines('• 当前生活作息与记录配合条件良好，执行阻力较低。', cardInnerWidth - 36, measureWith(FONTS.bodySmall))];

  const biometricsGridHeight = 178;
  const lifestyleBoxHeight = 28 + lifestyleLines.length * 22 + 8 + dietLines.length * 22 + 16;
  const expectationBoxHeight = 82 + expectationDetailLines.length * 25 + 18;
  const resistanceTagsTotalHeight = resistanceTagLines.reduce(
    (sum, lines) => sum + lines.length * 22 + 6,
    0,
  );
  const resistanceBoxHeight =
    54 + fitLabLines.length * 22 + 12 + resistanceTagsTotalHeight + 16;

  const summaryCardHeight =
    cardInnerPad +
    36 + // section title
    14 +
    biometricsGridHeight +
    14 +
    lifestyleBoxHeight +
    16 +
    expectationBoxHeight +
    16 +
    resistanceBoxHeight +
    cardInnerPad;

  // Zone 3: PAR-Q+ & chronic joint focus card
  const jointAreasLines = wrapTextLines(
    `重点关注部位：${model.jointAreasText}`,
    cardInnerWidth - 32,
    measureWith(FONTS.bodyBold),
  );
  const jointNotesLines =
    model.jointNotesText.length > 0
      ? wrapTextLines(
          `补充说明：${model.jointNotesText}`,
          cardInnerWidth - 32,
          measureWith(FONTS.bodySmall),
        )
      : [];

  const jointBoxHeight =
    24 +
    jointAreasLines.length * 24 +
    (jointNotesLines.length > 0 ? 10 + jointNotesLines.length * 22 : 0) +
    18;

  const safetyCardHeight =
    cardInnerPad +
    36 + // section title
    14 +
    52 + // PAR-Q+ green banner
    14 +
    jointBoxHeight +
    cardInnerPad;

  // Zone 4: Clauses receipt card
  const clauseLayouts: PosterClauseLayout[] = model.clauses.map((clause) => {
    const headerLines = wrapTextLines(
      clause.header,
      cardInnerWidth - 28,
      measureWith(FONTS.clauseHeader),
    );
    const bodyLines = wrapTextLines(
      clause.content,
      cardInnerWidth - 28,
      measureWith(FONTS.clauseBody),
    );
    const height =
      18 + headerLines.length * 25 + 8 + bodyLines.length * 24 + 18;
    return { headerLines, bodyLines, height };
  });

  const clausesBodyHeight = clauseLayouts.reduce(
    (sum, item, idx) => sum + item.height + (idx > 0 ? 12 : 0),
    0,
  );
  const clausesCardHeight =
    cardInnerPad +
    36 + // section title
    16 +
    clausesBodyHeight +
    cardInnerPad;

  // Bottom disclaimer
  const disclaimerLines = wrapTextLines(
    model.disclaimer,
    cardInnerWidth - 24,
    measureWith(FONTS.disclaimer),
  );
  const disclaimerHeight = 20 + disclaimerLines.length * 22 + 20;

  const totalHeight =
    outerPad +
    headerCardHeight +
    sectionGap +
    summaryCardHeight +
    sectionGap +
    safetyCardHeight +
    sectionGap +
    clausesCardHeight +
    sectionGap +
    disclaimerHeight +
    outerPad +
    12;

  return {
    logicalWidth,
    outerPad,
    cardWidth,
    cardInnerPad,
    cardInnerWidth,
    sectionGap,
    headerCardHeight,
    summaryCardHeight,
    safetyCardHeight,
    clausesCardHeight,
    disclaimerHeight,
    totalHeight,
    wrapped: {
      lifestyleLines,
      dietLines,
      expectationDetailLines,
      fitLabLines,
      resistanceTagLines,
      jointAreasLines,
      jointNotesLines,
      clauseLayouts,
      disclaimerLines,
    },
  };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawGlassBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  options: {
    radius?: number;
    fillTop?: string;
    fillBottom?: string;
    stroke?: string;
    topHighlight?: string;
  } = {},
): void {
  const radius = options.radius ?? 20;
  const grad = ctx.createLinearGradient(x, y, x, y + height);
  grad.addColorStop(0, options.fillTop ?? 'rgba(255, 255, 255, 0.062)');
  grad.addColorStop(1, options.fillBottom ?? 'rgba(255, 255, 255, 0.025)');

  drawRoundedRectPath(ctx, x, y, width, height, radius);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = options.stroke ?? 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Subtle top glass rim specular highlight
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + radius, y + 1);
  ctx.lineTo(x + width - radius, y + 1);
  ctx.strokeStyle = options.topHighlight ?? 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawSectionHeading(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  indexTag: string,
  title: string,
): void {
  drawRoundedRectPath(ctx, x, y, 36, 26, 7);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = `700 13px ${FONT_MONO}`;
  ctx.fillStyle = '#7DD3FC';
  ctx.textBaseline = 'middle';
  ctx.fillText(indexTag, x + 9, y + 13.5);

  ctx.font = FONTS.sectionTitle;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(title, x + 46, y + 13.5);
}

export interface PosterExportArtifact {
  pngDataUrl: string;
  digestCode: string;
  timestampISO: string;
  formattedTime: string;
  logicalWidth: number;
  logicalHeight: number;
  pixelWidth: number;
  pixelHeight: number;
  fileName: string;
}

/**
 * Pass 2: Renders the complete 4-zone high-DPI confirmation poster onto an offscreen native
 * HTML5 Canvas 2D context (750px logical width × scale 2 = 1500px physical PNG).
 */
export function renderAssessmentPosterPng(
  input: PosterRenderInput,
): PosterExportArtifact {
  if (typeof document === 'undefined') {
    throw new Error('Canvas rendering requires a browser DOM environment.');
  }

  const model = buildPosterRenderModel(input);

  // Measure using an offscreen scratch context for exact font glyph metrics
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) {
    throw new Error('Unable to acquire 2D canvas context for layout measurement.');
  }

  const measureProvider: FontMeasureProvider = (fontSpec, text) => {
    measureCtx.font = fontSpec;
    return measureCtx.measureText(text).width;
  };

  const layout = measurePosterLayout(model, measureProvider);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(layout.logicalWidth * POSTER_SCALE);
  canvas.height = Math.round(layout.totalHeight * POSTER_SCALE);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to acquire 2D canvas context for poster rendering.');
  }

  ctx.scale(POSTER_SCALE, POSTER_SCALE);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  // 1. Deep void dark background + low-opacity atmospheric nebula radial glows
  const bgGrad = ctx.createLinearGradient(0, 0, 0, layout.totalHeight);
  bgGrad.addColorStop(0, '#06080F');
  bgGrad.addColorStop(0.5, '#0A1020');
  bgGrad.addColorStop(1, '#060912');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, layout.logicalWidth, layout.totalHeight);

  const cyanGlow = ctx.createRadialGradient(120, 120, 10, 120, 120, 420);
  cyanGlow.addColorStop(0, 'rgba(56, 189, 248, 0.13)');
  cyanGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(0, 0, layout.logicalWidth, 640);

  const indigoGlow = ctx.createRadialGradient(640, 320, 10, 640, 320, 400);
  indigoGlow.addColorStop(0, 'rgba(99, 102, 241, 0.12)');
  indigoGlow.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = indigoGlow;
  ctx.fillRect(0, 0, layout.logicalWidth, 800);

  const amberGlow = ctx.createRadialGradient(
    375,
    layout.totalHeight - 180,
    10,
    375,
    layout.totalHeight - 180,
    460,
  );
  amberGlow.addColorStop(0, 'rgba(245, 158, 11, 0.08)');
  amberGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = amberGlow;
  ctx.fillRect(0, Math.max(0, layout.totalHeight - 700), layout.logicalWidth, 700);

  const x0 = layout.outerPad;
  const innerX = x0 + layout.cardInnerPad;
  let cursorY = layout.outerPad;

  // ==================== ZONE 1: BRAND HEADER ====================
  drawGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.headerCardHeight, {
    radius: 22,
    fillTop: 'rgba(255, 255, 255, 0.075)',
    fillBottom: 'rgba(255, 255, 255, 0.03)',
    stroke: 'rgba(255, 255, 255, 0.14)',
  });

  // Top brand title + mode pill
  ctx.font = FONTS.brandTitle;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(model.brandTitle, innerX, cursorY + 28);

  ctx.font = FONTS.brandSubtitle;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(model.brandSubtitle, innerX, cursorY + 68);

  // Mode badge top-right
  ctx.font = FONTS.badge;
  const badgeTextWidth = ctx.measureText(model.modeBadge).width;
  const badgeW = badgeTextWidth + 28;
  const badgeX = x0 + layout.cardWidth - layout.cardInnerPad - badgeW;
  const badgeY = cursorY + 28;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, 32, 16);
  ctx.fillStyle =
    model.mode === 'offline_1v1'
      ? 'rgba(56, 189, 248, 0.18)'
      : 'rgba(129, 140, 248, 0.2)';
  ctx.fill();
  ctx.strokeStyle =
    model.mode === 'offline_1v1'
      ? 'rgba(56, 189, 248, 0.45)'
      : 'rgba(129, 140, 248, 0.48)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = model.mode === 'offline_1v1' ? '#BAE6FD' : '#E0E7FF';
  ctx.textBaseline = 'middle';
  ctx.fillText(model.modeBadge, badgeX + 14, badgeY + 16.5);
  ctx.textBaseline = 'top';

  // Horizontal divider
  const headerDividerY = cursorY + 106;
  ctx.beginPath();
  ctx.moveTo(innerX, headerDividerY);
  ctx.lineTo(innerX + layout.cardInnerWidth, headerDividerY);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Client Name + Generation Time + Verification Digest
  const metaY = headerDividerY + 18;
  ctx.font = FONTS.metaLabel;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('咨询者称呼', innerX, metaY);
  ctx.fillText('评估生成时间', innerX + 215, metaY);

  ctx.font = FONTS.metaValue;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(model.clientName, innerX, metaY + 24);
  ctx.font = `600 17px ${FONT_MONO}`;
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText(model.formattedTime, innerX + 215, metaY + 25);

  // Tamper-evident Digest Box on right
  const digestBoxW = 200;
  const digestBoxH = 66;
  const digestBoxX = innerX + layout.cardInnerWidth - digestBoxW;
  const digestBoxY = metaY - 2;
  drawGlassBox(ctx, digestBoxX, digestBoxY, digestBoxW, digestBoxH, {
    radius: 14,
    fillTop: 'rgba(56, 189, 248, 0.12)',
    fillBottom: 'rgba(56, 189, 248, 0.04)',
    stroke: 'rgba(56, 189, 248, 0.34)',
  });
  ctx.font = `500 12px ${FONT_SANS}`;
  ctx.fillStyle = '#7DD3FC';
  ctx.fillText('防篡改校验摘要码', digestBoxX + 16, digestBoxY + 12);
  ctx.font = FONTS.digestValue;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(model.digestCode, digestBoxX + 16, digestBoxY + 32);

  // Privacy footnote in header
  ctx.font = `400 12.5px ${FONT_SANS}`;
  ctx.fillStyle = '#64748B';
  ctx.fillText(
    '本地内存实时核算生成 · 零云端留存 · 请完整核对下方条款回执',
    innerX,
    cursorY + layout.headerCardHeight - 28,
  );

  cursorY += layout.headerCardHeight + layout.sectionGap;

  // ==================== ZONE 2: COACH INTAKE OVERVIEW ====================
  drawGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.summaryCardHeight, {
    radius: 22,
  });

  let y = cursorY + layout.cardInnerPad;
  drawSectionHeading(ctx, innerX, y, '01', '教练接单速览 · 体征与执行审计');
  y += 36 + 14;

  // 2x2 Biometrics Grid
  const colGap = 14;
  const cellW = (layout.cardInnerWidth - colGap) / 2;
  const cellH = 82;
  const cells: ReadonlyArray<{
    label: string;
    value: string;
    sub?: string;
    mono?: boolean;
  }> = [
    {
      label: '基础体征',
      value: model.biometricsSummary,
      sub: `视觉体脂：${model.bodyFatLabel}`,
    },
    {
      label: '体重目标方向',
      value: model.weightGoalSummary,
      sub: '纯生理趋势参考，不承诺违背规律暴瘦',
    },
    {
      label: 'TDEE 日常总消耗参考区间',
      value: model.tdeeRangeText,
      sub: model.bmrSubtext,
      mono: true,
    },
    {
      label: '周期对比基线',
      value: `期望 ${input.step1.expectedWeeks} 周 vs 建议 ${input.report.recommendedWeeksRange.min}–${input.report.recommendedWeeksRange.max} 周`,
      sub:
        model.expectationStatus === 'unrealistic_fast'
          ? '状态：预期过快（需课前面谈校准）'
          : '状态：符合生理安全速率区间',
    },
  ];

  cells.forEach((cell, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = innerX + col * (cellW + colGap);
    const cy = y + row * (cellH + 14);
    drawGlassBox(ctx, cx, cy, cellW, cellH, {
      radius: 14,
      fillTop: 'rgba(255, 255, 255, 0.045)',
      fillBottom: 'rgba(255, 255, 255, 0.02)',
      stroke: 'rgba(255, 255, 255, 0.09)',
    });

    ctx.font = FONTS.metricLabel;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(cell.label, cx + 14, cy + 12);

    ctx.font = cell.mono ? FONTS.metricMono : `600 16.5px ${FONT_SANS}`;
    ctx.fillStyle = cell.mono ? '#7DD3FC' : '#F8FAFC';
    ctx.fillText(cell.value, cx + 14, cy + 33);

    if (cell.sub) {
      ctx.font = `400 12.5px ${FONT_SANS}`;
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(cell.sub, cx + 14, cy + 59);
    }
  });

  y += 178 + 14;

  // Lifestyle & diet baseline strip
  const lifestyleBoxH =
    28 +
    layout.wrapped.lifestyleLines.length * 22 +
    8 +
    layout.wrapped.dietLines.length * 22 +
    16;
  drawGlassBox(ctx, innerX, y, layout.cardInnerWidth, lifestyleBoxH, {
    radius: 14,
    fillTop: 'rgba(255, 255, 255, 0.035)',
    fillBottom: 'rgba(255, 255, 255, 0.015)',
    stroke: 'rgba(255, 255, 255, 0.08)',
  });
  let ly = y + 14;
  ctx.font = `600 13px ${FONT_SANS}`;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('日常活动、训练频率与饮食画像', innerX + 14, ly);
  ly += 20;
  ctx.font = FONTS.bodySmall;
  ctx.fillStyle = '#E2E8F0';
  for (const line of layout.wrapped.lifestyleLines) {
    ctx.fillText(line, innerX + 14, ly);
    ly += 22;
  }
  ly += 6;
  ctx.fillStyle = '#CBD5E1';
  for (const line of layout.wrapped.dietLines) {
    ctx.fillText(line, innerX + 14, ly);
    ly += 22;
  }
  y += lifestyleBoxH + 16;

  // Expectation feasibility highlight box
  const isFast = model.expectationStatus === 'unrealistic_fast';
  const expectationBoxH = 82 + layout.wrapped.expectationDetailLines.length * 25 + 18;
  drawGlassBox(ctx, innerX, y, layout.cardInnerWidth, expectationBoxH, {
    radius: 16,
    fillTop: isFast ? 'rgba(245, 158, 11, 0.18)' : 'rgba(16, 185, 129, 0.13)',
    fillBottom: isFast ? 'rgba(245, 158, 11, 0.07)' : 'rgba(16, 185, 129, 0.04)',
    stroke: isFast ? 'rgba(251, 191, 36, 0.55)' : 'rgba(52, 211, 153, 0.38)',
    topHighlight: isFast ? 'rgba(254, 243, 199, 0.28)' : 'rgba(209, 250, 229, 0.22)',
  });

  ctx.font = `700 17px ${FONT_SANS}`;
  ctx.fillStyle = isFast ? '#FDE68A' : '#A7F3D0';
  ctx.fillText(
    isFast ? `▲ ${model.expectationHeadline}` : `✓ ${model.expectationHeadline}`,
    innerX + 18,
    y + 18,
  );

  ctx.font = `600 15px ${FONT_MONO}`;
  ctx.fillStyle = isFast ? '#FEF3C7' : '#D1FAE5';
  ctx.fillText(model.expectationCompareLine, innerX + 18, y + 48);

  let ey = y + 80;
  ctx.font = FONTS.bodyRegular;
  ctx.fillStyle = '#F1F5F9';
  for (const line of layout.wrapped.expectationDetailLines) {
    ctx.fillText(line, innerX + 18, ey);
    ey += 25;
  }
  y += expectationBoxH + 16;

  // Execution resistance & FitLab compliance box
  const resistanceColor =
    model.resistanceLevel === 'high'
      ? {
          fillTop: 'rgba(225, 29, 72, 0.14)',
          fillBottom: 'rgba(159, 18, 57, 0.05)',
          stroke: 'rgba(251, 113, 133, 0.4)',
          badgeFill: 'rgba(244, 63, 94, 0.24)',
          badgeText: '#FECDD3',
        }
      : model.resistanceLevel === 'medium'
        ? {
            fillTop: 'rgba(245, 158, 11, 0.12)',
            fillBottom: 'rgba(245, 158, 11, 0.04)',
            stroke: 'rgba(251, 191, 36, 0.34)',
            badgeFill: 'rgba(245, 158, 11, 0.22)',
            badgeText: '#FDE68A',
          }
        : {
            fillTop: 'rgba(16, 185, 129, 0.11)',
            fillBottom: 'rgba(16, 185, 129, 0.035)',
            stroke: 'rgba(52, 211, 153, 0.3)',
            badgeFill: 'rgba(16, 185, 129, 0.22)',
            badgeText: '#A7F3D0',
          };

  const resistanceTagsTotalH = layout.wrapped.resistanceTagLines.reduce(
    (sum, lines) => sum + lines.length * 22 + 6,
    0,
  );
  const resistanceBoxH =
    54 + layout.wrapped.fitLabLines.length * 22 + 12 + resistanceTagsTotalH + 16;

  drawGlassBox(ctx, innerX, y, layout.cardInnerWidth, resistanceBoxH, {
    radius: 16,
    fillTop: resistanceColor.fillTop,
    fillBottom: resistanceColor.fillBottom,
    stroke: resistanceColor.stroke,
  });

  ctx.font = `700 16px ${FONT_SANS}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('执行阻力审计与贝果 FitLab 配合度', innerX + 16, y + 18);

  // Resistance level badge on top-right of sub-box
  ctx.font = `700 13.5px ${FONT_SANS}`;
  const rLabel = `评级：${model.resistanceLevelLabel}`;
  const rBadgeW = ctx.measureText(rLabel).width + 22;
  const rBadgeX = innerX + layout.cardInnerWidth - 16 - rBadgeW;
  drawRoundedRectPath(ctx, rBadgeX, y + 14, rBadgeW, 26, 13);
  ctx.fillStyle = resistanceColor.badgeFill;
  ctx.fill();
  ctx.fillStyle = resistanceColor.badgeText;
  ctx.textBaseline = 'middle';
  ctx.fillText(rLabel, rBadgeX + 11, y + 27.5);
  ctx.textBaseline = 'top';

  let ry = y + 52;
  ctx.font = FONTS.bodySmall;
  ctx.fillStyle = '#E2E8F0';
  for (const line of layout.wrapped.fitLabLines) {
    ctx.fillText(line, innerX + 16, ry);
    ry += 22;
  }
  ry += 10;

  ctx.fillStyle = '#F1F5F9';
  for (const tagLines of layout.wrapped.resistanceTagLines) {
    for (const line of tagLines) {
      ctx.fillText(line, innerX + 18, ry);
      ry += 22;
    }
    ry += 6;
  }

  cursorY += layout.summaryCardHeight + layout.sectionGap;

  // ==================== ZONE 3: PAR-Q+ & JOINT FOCUS ====================
  drawGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.safetyCardHeight, {
    radius: 22,
  });

  y = cursorY + layout.cardInnerPad;
  drawSectionHeading(ctx, innerX, y, '02', '运动安全与首课伤病重点关注栏');
  y += 36 + 14;

  // PAR-Q+ Green Banner
  drawGlassBox(ctx, innerX, y, layout.cardInnerWidth, 52, {
    radius: 14,
    fillTop: 'rgba(16, 185, 129, 0.18)',
    fillBottom: 'rgba(16, 185, 129, 0.08)',
    stroke: 'rgba(52, 211, 153, 0.46)',
  });
  ctx.font = `700 17px ${FONT_SANS}`;
  ctx.fillStyle = '#A7F3D0';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✓ ${model.parqSummaryLine}`, innerX + 18, y + 26.5);
  ctx.textBaseline = 'top';

  y += 52 + 14;

  // Chronic joints & notes box
  const jointBoxH =
    24 +
    layout.wrapped.jointAreasLines.length * 24 +
    (layout.wrapped.jointNotesLines.length > 0
      ? 10 + layout.wrapped.jointNotesLines.length * 22
      : 0) +
    18;
  drawGlassBox(ctx, innerX, y, layout.cardInnerWidth, jointBoxH, {
    radius: 14,
    fillTop: 'rgba(255, 255, 255, 0.04)',
    fillBottom: 'rgba(255, 255, 255, 0.018)',
    stroke: 'rgba(255, 255, 255, 0.09)',
  });

  let jy = y + 18;
  ctx.font = FONTS.bodyBold;
  ctx.fillStyle = '#F8FAFC';
  for (const line of layout.wrapped.jointAreasLines) {
    ctx.fillText(line, innerX + 16, jy);
    jy += 24;
  }
  if (layout.wrapped.jointNotesLines.length > 0) {
    jy += 8;
    ctx.font = FONTS.bodySmall;
    ctx.fillStyle = '#CBD5E1';
    for (const line of layout.wrapped.jointNotesLines) {
      ctx.fillText(line, innerX + 16, jy);
      jy += 22;
    }
  }

  cursorY += layout.safetyCardHeight + layout.sectionGap;

  // ==================== ZONE 4: 5 CLAUSES RECEIPT ====================
  drawGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.clausesCardHeight, {
    radius: 22,
  });

  y = cursorY + layout.cardInnerPad;
  drawSectionHeading(
    ctx,
    innerX,
    y,
    '03',
    `服务边界已阅确认回执（${model.modeBadge} · 5/5 逐项勾选）`,
  );
  y += 36 + 16;

  layout.wrapped.clauseLayouts.forEach((clauseLayout, idx) => {
    drawGlassBox(ctx, innerX, y, layout.cardInnerWidth, clauseLayout.height, {
      radius: 14,
      fillTop: 'rgba(255, 255, 255, 0.042)',
      fillBottom: 'rgba(255, 255, 255, 0.018)',
      stroke: 'rgba(255, 255, 255, 0.095)',
    });

    let cy = y + 16;
    ctx.font = FONTS.clauseHeader;
    ctx.fillStyle = '#6EE7B7';
    for (const hLine of clauseLayout.headerLines) {
      ctx.fillText(hLine, innerX + 14, cy);
      cy += 25;
    }

    cy += 6;
    ctx.font = FONTS.clauseBody;
    ctx.fillStyle = '#CBD5E1';
    for (const bLine of clauseLayout.bodyLines) {
      ctx.fillText(bLine, innerX + 14, cy);
      cy += 24;
    }

    y += clauseLayout.height + (idx < layout.wrapped.clauseLayouts.length - 1 ? 12 : 0);
  });

  cursorY += layout.clausesCardHeight + layout.sectionGap;

  // ==================== BOTTOM DISCLAIMER ====================
  drawGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.disclaimerHeight, {
    radius: 16,
    fillTop: 'rgba(255, 255, 255, 0.032)',
    fillBottom: 'rgba(255, 255, 255, 0.015)',
    stroke: 'rgba(255, 255, 255, 0.08)',
  });

  let dy = cursorY + 18;
  ctx.font = FONTS.disclaimer;
  ctx.fillStyle = '#94A3B8';
  for (const line of layout.wrapped.disclaimerLines) {
    ctx.fillText(line, x0 + 24, dy);
    dy += 22;
  }

  const pngDataUrl = canvas.toDataURL('image/png');
  const safeNameSegment = model.clientName.replace(/[^\u4e00-\u9fa5A-Za-z0-9_-]/g, '') || 'client';
  const fileName = `姜贝果课前评估-${safeNameSegment}-${model.digestCode}.png`;

  return {
    pngDataUrl,
    digestCode: model.digestCode,
    timestampISO: model.timestampISO,
    formattedTime: model.formattedTime,
    logicalWidth: layout.logicalWidth,
    logicalHeight: Math.round(layout.totalHeight),
    pixelWidth: canvas.width,
    pixelHeight: canvas.height,
    fileName,
  };
}
