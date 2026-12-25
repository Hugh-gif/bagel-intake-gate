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
export const POSTER_MAX_SAFE_BYTES = 1_572_864; // 1.5 MB ceiling for fast WeChat long-press saving
export const POSTER_DISCLAIMER =
  '这份评估单只是课前方便教练了解情况、帮你排课参考，不能代替医院看病、吃药或医疗康复。全部内容都在你的手机本地生成，不会上传到任何服务器。';
export const NO_CHRONIC_JOINT_FALLBACK = '目前没有明显不舒服的部位';

export interface BodyFatOptionMeta<T extends VisualBodyFatRange = VisualBodyFatRange> {
  value: T;
  rangeLabel: string;
  tag: string;
  cue: string;
}

export const MALE_BODY_FAT_OPTIONS: readonly BodyFatOptionMeta<MaleBodyFatRange>[] = [
  {
    value: 'male_under_12',
    rangeLabel: '12% 以下',
    tag: '线条很清晰',
    cue: '腹肌一块一块很清楚，肚子和腰两侧基本捏不到软肉，四肢能看到青筋。',
  },
  {
    value: 'male_12_15',
    rangeLabel: '12%–15%',
    tag: '隐约有腹肌',
    cue: '肚子基本平坦，照镜子隐约能看到腹肌线条，腰两边没有明显鼓出来的肉。',
  },
  {
    value: 'male_16_20',
    rangeLabel: '16%–20%',
    tag: '看着比较匀称',
    cue: '穿衣显瘦不胖，肚子大致平坦或稍微带点肉，肚脐旁边能捏起薄薄一层软肉。',
  },
  {
    value: 'male_21_25',
    rangeLabel: '21%–25%',
    tag: '腰腹有点肉',
    cue: '腰腹能捏起一层软肉、穿修身衣服略显肚子，坐下来小肚子会有明显褶皱。',
  },
  {
    value: 'male_26_30',
    rangeLabel: '26%–30%',
    tag: '腰围偏圆润',
    cue: '肚子鼓得比较明显，胸口、腹部和腰两侧软肉较厚，整个人看着偏壮或圆润。',
  },
  {
    value: 'male_over_30',
    rangeLabel: '30% 以上',
    tag: '体脂基数偏高',
    cue: '肚子和腰围脂肪比较集中，平时走快了或爬楼梯容易觉得喘、膝盖有负担。',
  },
];

export const FEMALE_BODY_FAT_OPTIONS: readonly BodyFatOptionMeta<FemaleBodyFatRange>[] = [
  {
    value: 'female_under_20',
    rangeLabel: '20% 以下',
    tag: '紧致有线条',
    cue: '马甲线和肩背线条都很清楚，腰腹摸着紧实没什么赘肉，平时运动很规律。',
  },
  {
    value: 'female_20_24',
    rangeLabel: '20%–24%',
    tag: '苗条匀称',
    cue: '锁骨和腰线挺明显，肚子基本平坦，收紧肚子时隐约能看到马甲线，四肢匀称。',
  },
  {
    value: 'female_25_29',
    rangeLabel: '25%–29%',
    tag: '柔和偏匀称',
    cue: '整体比例协调柔和，小肚子、大臂后侧或大腿根能捏起一点软肉，穿衣显身材。',
  },
  {
    value: 'female_30_34',
    rangeLabel: '30%–34%',
    tag: '局部有点囤肉',
    cue: '腰腹能捏起一层软肉、穿修身衣服略显肚子，臀腿外侧或手臂也稍显饱满。',
  },
  {
    value: 'female_35_39',
    rangeLabel: '35%–39%',
    tag: '整体偏丰满',
    cue: '腰腹和下半身脂肪明显多一些，后背和腋下容易勒出痕迹，身体线条偏圆润。',
  },
  {
    value: 'female_over_40',
    rangeLabel: '40% 以上',
    tag: '体脂基数偏高',
    cue: '全身脂肪占比偏高，腰腹和腿脚平时负担较重，运动需要从温和护关节慢慢开始。',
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
  sedentary: '基本坐着办公（每天不到 5,000 步）',
  lightly_active: '日常少量走动（每天 5,000–8,000 步）',
  moderately_active: '平时走动较多，或已有规律运动',
  very_active: '日常体力活动量大，或经常高强度运动',
};

export const DINING_OUT_LABELS: Readonly<Record<DiningOutFrequency, string>> = {
  rarely: '基本自己做饭（每周外食 ≤ 1 次）',
  sometimes: '偶尔吃外卖或下馆子（每周 2–3 次）',
  often: '经常外食或外卖（每周 4–6 次）',
  almost_daily: '几乎顿顿外食或应酬（每周 ≥ 7 次）',
};

export const PROTEIN_HABIT_LABELS: Readonly<Record<ProteinIntakeHabit, string>> = {
  adequate: '平时爱吃肉蛋奶，每顿都有',
  inconsistent: '正常吃，但吃不多',
  meat_averse_or_difficult: '不太爱吃肉，吃多了觉得腻或顶得慌',
};

export const FITLAB_COMPLIANCE_LABELS: Readonly<Record<FitLabComplianceLevel, string>> = {
  willing: '没问题，愿意配合记录',
  hesitant: '尽量记，忙起来怕偶尔忘',
  refuse: '不想记，觉得每天记录太麻烦',
};

export const CHRONIC_JOINT_LABELS: Readonly<Record<ChronicJointArea, string>> = {
  cervical_spine: '脖子 / 颈肩',
  shoulder: '肩膀',
  elbow_wrist: '手肘 / 手腕',
  lumbar_spine: '腰背 / 下背',
  hip: '胯部 / 髋关节',
  knee: '膝盖',
  ankle_foot: '脚踝 / 脚底',
};

export const GOAL_DIRECTION_LABELS: Readonly<Record<GoalDirection, string>> = {
  fat_loss: '减脂掉秤',
  muscle_gain: '增重涨肌肉',
  recomposition: '塑形紧致线条',
};

export const RESISTANCE_LEVEL_LABELS: Readonly<Record<ResistanceLevel, string>> = {
  low: '比较顺手',
  medium: '需要多留心',
  high: '挑战比较大',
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

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 KB';
  }
  if (bytes >= 1_048_576) {
    return `${(bytes / 1_048_576).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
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

    const tokens = paragraph.match(/[A-Za-z0-9._%+\-–~/]+|\s+|[\s\S]/gu) ?? [paragraph];
    let currentLine = '';

    for (const token of tokens) {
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

      if (measureWidth(token) <= safeMaxWidth) {
        currentLine = token;
        continue;
      }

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
  dailyCalorieRangeText: string;
  baseCalorieSubtext: string;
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
  safetySummaryLine: string;
  jointAreasText: string;
  jointNotesText: string;
  clauses: PosterClauseRecord[];
  disclaimer: string;
}

/**
 * Builds the validated, plain-Chinese display model consumed by the Canvas 2D painter.
 * Throws if pre-exercise health screening is not cleared or any of the 5 agreements is unchecked.
 */
export function buildPosterRenderModel(input: PosterRenderInput): PosterRenderModel {
  const screeningResult = evaluateParq(input.step2.parqAnswers);
  if (!screeningResult.canGenerateProtocol) {
    throw new Error(
      `Health screening not cleared (status=${screeningResult.status}); poster generation blocked.`,
    );
  }

  if (!areAllClausesAccepted(input.mode, input.step2.acceptedClauses)) {
    throw new Error('All 5 agreements must be individually checked before exporting poster.');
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
      ? '维持体重'
      : `${deltaSign}${input.report.weightDeltaKg.toFixed(1)} 公斤`;

  const jointLabels = normalizedStep2.chronicJointAreas.map(
    (area) => CHRONIC_JOINT_LABELS[area],
  );
  const jointAreasText =
    jointLabels.length > 0 ? jointLabels.join('、') : NO_CHRONIC_JOINT_FALLBACK;

  return {
    brandTitle: '姜贝果 · 私教课前评估与说明',
    brandSubtitle: '了解身体现状 · 确认运动安全 · 明确上课约定',
    mode: input.mode,
    modeBadge: SERVICE_MODE_LABELS[input.mode],
    clientName: trimmedName || '未填称呼',
    timestampISO: input.timestampISO,
    formattedTime: formatPosterTimestamp(input.timestampISO),
    digestCode,
    biometricsSummary: `${SEX_LABELS[normalizedStep1.sex]} · ${normalizedStep1.age} 岁 · ${normalizedStep1.heightCm} 厘米`,
    weightGoalSummary: `${normalizedStep1.currentWeightKg} → ${normalizedStep1.targetWeightKg} 公斤（${deltaText}）`,
    bodyFatLabel: getVisualBodyFatLabel(normalizedStep1.visualBodyFatRange),
    dailyCalorieRangeText: `${formatNumberWithComma(input.report.tdeeRangeKcal.min)} ~ ${formatNumberWithComma(input.report.tdeeRangeKcal.max)} 千卡`,
    baseCalorieSubtext: `基础代谢估算约 ${formatNumberWithComma(input.report.bmrKcal)} 千卡 · 仅作日常参考`,
    lifestyleBaseline: `${ACTIVITY_LEVEL_LABELS[normalizedStep1.activityLevel]} · 每周练 ${normalizedStep1.weeklyTrainingSessions} 次 · 每天睡 ${normalizedStep1.averageSleepHours} 小时`,
    dietBaseline: `外食：${DINING_OUT_LABELS[normalizedStep1.diningOutFrequency]} ｜ 吃肉蛋白：${PROTEIN_HABIT_LABELS[normalizedStep1.proteinHabit]}`,
    expectationStatus: input.report.expectationStatus,
    expectationHeadline:
      input.report.expectationStatus === 'unrealistic_fast'
        ? '时间定得偏紧 · 建议当面再聊聊'
        : '目标时间安排比较稳妥',
    expectationCompareLine: `期望用时：${normalizedStep1.expectedWeeks} 周  ｜  建议留出：${input.report.recommendedWeeksRange.min} ~ ${input.report.recommendedWeeksRange.max} 周`,
    expectationDetail: input.report.expectationSummary,
    resistanceLevel: input.report.resistanceLevel,
    resistanceLevelLabel: RESISTANCE_LEVEL_LABELS[input.report.resistanceLevel],
    fitLabComplianceLabel: FITLAB_COMPLIANCE_LABELS[normalizedStep1.fitLabCompliance],
    resistanceTagLabels: input.report.resistanceTags.map((t) => t.label),
    safetySummaryLine: '运动前 7 项身体健康核对：全部选「否」，可以放心安排训练',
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
  metricMono: `700 20px ${FONT_MONO}`,
  bodyRegular: `400 16px ${FONT_SANS}`,
  bodyBold: `600 16px ${FONT_SANS}`,
  bodySmall: `400 14px ${FONT_SANS}`,
  clauseHeader: `700 17px ${FONT_SANS}`,
  clauseBody: `400 15.5px ${FONT_SANS}`,
  disclaimer: `400 14px ${FONT_SANS}`,
} as const;

/**
 * Pass 1: Pure deterministic geometry calculation so the canvas height is allocated once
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
  const sectionGap = 20;

  const measureWith = (fontSpec: string): MeasureTextFn => (text: string) =>
    measure(fontSpec, text);

  const headerCardHeight = 236;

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
    `贝果 FitLab 随手记录意愿：${model.fitLabComplianceLabel}`,
    cardInnerWidth - 32,
    measureWith(FONTS.bodySmall),
  );

  const resistanceTagLines =
    model.resistanceTagLabels.length > 0
      ? model.resistanceTagLabels.map((label) =>
          wrapTextLines(`• ${label}`, cardInnerWidth - 36, measureWith(FONTS.bodySmall)),
        )
      : [
          wrapTextLines(
            '• 平时作息、饮食和配合记录的条件都比较顺手，起步很省心。',
            cardInnerWidth - 36,
            measureWith(FONTS.bodySmall),
          ),
        ];

  const biometricsGridHeight = 178;
  const lifestyleBoxHeight =
    28 + lifestyleLines.length * 22 + 8 + dietLines.length * 22 + 16;
  const expectationBoxHeight = 82 + expectationDetailLines.length * 25 + 18;
  const resistanceTagsTotalHeight = resistanceTagLines.reduce(
    (sum, lines) => sum + lines.length * 22 + 6,
    0,
  );
  const resistanceBoxHeight =
    54 + fitLabLines.length * 22 + 12 + resistanceTagsTotalHeight + 16;

  const summaryCardHeight =
    cardInnerPad +
    36 +
    14 +
    biometricsGridHeight +
    14 +
    lifestyleBoxHeight +
    16 +
    expectationBoxHeight +
    16 +
    resistanceBoxHeight +
    cardInnerPad;

  const jointAreasLines = wrapTextLines(
    `第一节课重点留意部位：${model.jointAreasText}`,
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
    cardInnerPad + 36 + 14 + 52 + 14 + jointBoxHeight + cardInnerPad;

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
    cardInnerPad + 36 + 16 + clausesBodyHeight + cardInnerPad;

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

/**
 * Draws clean solid-fill frosted-style vector cards with top specular highlight lines.
 * Avoiding per-pixel smooth gradients keeps lossless PNG size well below 1.5 MB at 1500px width.
 */
function drawCrispGlassBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  options: {
    radius?: number;
    fill?: string;
    stroke?: string;
    topHighlight?: string;
  } = {},
): void {
  const radius = options.radius ?? 20;
  drawRoundedRectPath(ctx, x, y, width, height, radius);
  ctx.fillStyle = options.fill ?? '#0D1322';
  ctx.fill();

  ctx.strokeStyle = options.stroke ?? '#232D42';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + radius, y + 1);
  ctx.lineTo(x + width - radius, y + 1);
  ctx.strokeStyle = options.topHighlight ?? '#33415C';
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
  ctx.fillStyle = '#0F293D';
  ctx.fill();
  ctx.strokeStyle = '#1E5B7D';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = `700 13px ${FONT_MONO}`;
  ctx.fillStyle = '#7DD3FC';
  ctx.textBaseline = 'middle';
  ctx.fillText(indexTag, x + 9, y + 13.5);

  ctx.font = FONTS.sectionTitle;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(title, x + 46, y + 13.5);
  ctx.textBaseline = 'top';
}

export interface PosterExportArtifact {
  imageUrl: string;
  isObjectUrl: boolean;
  sizeBytes: number;
  digestCode: string;
  timestampISO: string;
  formattedTime: string;
  logicalWidth: number;
  logicalHeight: number;
  pixelWidth: number;
  pixelHeight: number;
  fileName: string;
}

export function revokePosterArtifact(artifact: PosterExportArtifact | null): void {
  if (
    artifact?.isObjectUrl &&
    typeof URL !== 'undefined' &&
    typeof URL.revokeObjectURL === 'function'
  ) {
    URL.revokeObjectURL(artifact.imageUrl);
  }
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIndex = dataUrl.indexOf(',');
  const base64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

function exportCanvasToArtifactUrl(
  canvas: HTMLCanvasElement,
): Promise<{ imageUrl: string; isObjectUrl: boolean; sizeBytes: number }> {
  if (
    typeof canvas.toBlob === 'function' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function'
  ) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (blob && blob.size > 0) {
          resolve({
            imageUrl: URL.createObjectURL(blob),
            isObjectUrl: true,
            sizeBytes: blob.size,
          });
          return;
        }
        const fallbackUrl = canvas.toDataURL('image/png');
        resolve({
          imageUrl: fallbackUrl,
          isObjectUrl: false,
          sizeBytes: estimateBase64Bytes(fallbackUrl),
        });
      }, 'image/png');
    });
  }

  const fallbackUrl = canvas.toDataURL('image/png');
  return Promise.resolve({
    imageUrl: fallbackUrl,
    isObjectUrl: false,
    sizeBytes: estimateBase64Bytes(fallbackUrl),
  });
}

/**
 * Pass 2: Renders the complete high-DPI confirmation poster onto native Canvas 2D
 * (750px logical width × scale 2 = 1500px physical PNG) using clean flat glass palettes
 * and exports via canvas.toBlob + URL.createObjectURL so file size stays well below 1.5 MB.
 */
export async function renderAssessmentPosterPng(
  input: PosterRenderInput,
): Promise<PosterExportArtifact> {
  if (typeof document === 'undefined') {
    throw new Error('Canvas rendering requires a browser DOM environment.');
  }

  const model = buildPosterRenderModel(input);

  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) {
    throw new Error('无法初始化画布，请刷新页面后重试。');
  }

  const measureProvider: FontMeasureProvider = (fontSpec, text) => {
    measureCtx.font = fontSpec;
    return measureCtx.measureText(text).width;
  };

  const layout = measurePosterLayout(model, measureProvider);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(layout.logicalWidth * POSTER_SCALE);
  canvas.height = Math.round(layout.totalHeight * POSTER_SCALE);

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('无法初始化长图绘制环境，请换用系统自带浏览器重试。');
  }

  ctx.scale(POSTER_SCALE, POSTER_SCALE);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  // Clean uniform deep-void backdrop (eliminates PNG gradient bloat while maintaining crisp dark luxury)
  ctx.fillStyle = '#060912';
  ctx.fillRect(0, 0, layout.logicalWidth, layout.totalHeight);

  // Crisp 4px top brand accent bar
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(0, 0, layout.logicalWidth, 4);

  const x0 = layout.outerPad;
  const innerX = x0 + layout.cardInnerPad;
  let cursorY = layout.outerPad;

  // ==================== ZONE 1: BRAND HEADER ====================
  drawCrispGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.headerCardHeight, {
    radius: 22,
    fill: '#0E1526',
    stroke: '#273552',
    topHighlight: '#3E527A',
  });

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
  ctx.fillStyle = model.mode === 'offline_1v1' ? '#102C42' : '#1E2146';
  ctx.fill();
  ctx.strokeStyle = model.mode === 'offline_1v1' ? '#2A6D99' : '#4C51A8';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = model.mode === 'offline_1v1' ? '#BAE6FD' : '#E0E7FF';
  ctx.textBaseline = 'middle';
  ctx.fillText(model.modeBadge, badgeX + 14, badgeY + 16);
  ctx.textBaseline = 'top';

  // Horizontal divider
  const headerDividerY = cursorY + 106;
  ctx.beginPath();
  ctx.moveTo(innerX, headerDividerY);
  ctx.lineTo(innerX + layout.cardInnerWidth, headerDividerY);
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Client Name + Time + Record Number
  const metaY = headerDividerY + 18;
  ctx.font = FONTS.metaLabel;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('称呼', innerX, metaY);
  ctx.fillText('填写时间', innerX + 215, metaY);

  ctx.font = FONTS.metaValue;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(model.clientName, innerX, metaY + 24, 200);
  ctx.font = `600 17px ${FONT_MONO}`;
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText(model.formattedTime, innerX + 215, metaY + 25);

  // Record Number Box
  const digestBoxW = 200;
  const digestBoxH = 66;
  const digestBoxX = innerX + layout.cardInnerWidth - digestBoxW;
  const digestBoxY = metaY - 2;
  drawCrispGlassBox(ctx, digestBoxX, digestBoxY, digestBoxW, digestBoxH, {
    radius: 14,
    fill: '#0E2438',
    stroke: '#25668F',
    topHighlight: '#38BDF8',
  });
  ctx.font = `500 12px ${FONT_SANS}`;
  ctx.fillStyle = '#7DD3FC';
  ctx.fillText('记录编号', digestBoxX + 16, digestBoxY + 12);
  ctx.font = FONTS.digestValue;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(model.digestCode, digestBoxX + 16, digestBoxY + 32);

  ctx.font = `400 12.5px ${FONT_SANS}`;
  ctx.fillStyle = '#64748B';
  ctx.fillText(
    '手机本地生成 · 不上传服务器 · 请核对下方已同意的上课约定',
    innerX,
    cursorY + layout.headerCardHeight - 28,
  );

  cursorY += layout.headerCardHeight + layout.sectionGap;

  // ==================== ZONE 2: COACH INTAKE OVERVIEW ====================
  drawCrispGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.summaryCardHeight, {
    radius: 22,
    fill: '#0C1220',
    stroke: '#222D44',
    topHighlight: '#334260',
  });

  let y = cursorY + layout.cardInnerPad;
  drawSectionHeading(ctx, innerX, y, '01', '教练课前了解速览');
  y += 36 + 14;

  const colGap = 14;
  const cellW = (layout.cardInnerWidth - colGap) / 2;
  const cellH = 82;
  const cellTextMaxW = cellW - 28;
  const cells: ReadonlyArray<{
    label: string;
    value: string;
    sub?: string;
    mono?: boolean;
  }> = [
    {
      label: '基本情况',
      value: model.biometricsSummary,
      sub: `目前体型：${model.bodyFatLabel}`,
    },
    {
      label: '体重目标',
      value: model.weightGoalSummary,
      sub: `目标：${GOAL_DIRECTION_LABELS[input.report.goalDirection]} · 不承诺极速暴瘦`,
    },
    {
      label: '每天大约消耗热量',
      value: model.dailyCalorieRangeText,
      sub: model.baseCalorieSubtext,
      mono: true,
    },
    {
      label: '目标时间对比',
      value: `期望 ${input.step1.expectedWeeks} 周 vs 建议 ${input.report.recommendedWeeksRange.min} ~ ${input.report.recommendedWeeksRange.max} 周`,
      sub:
        model.expectationStatus === 'unrealistic_fast'
          ? '提醒：时间定得偏紧，建议当面聊聊'
          : '状态：时间安排在稳妥范围内',
    },
  ];

  cells.forEach((cell, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = innerX + col * (cellW + colGap);
    const cy = y + row * (cellH + 14);
    drawCrispGlassBox(ctx, cx, cy, cellW, cellH, {
      radius: 14,
      fill: '#121A2C',
      stroke: '#23304A',
      topHighlight: '#304163',
    });

    ctx.font = FONTS.metricLabel;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(cell.label, cx + 14, cy + 12, cellTextMaxW);

    ctx.font = cell.mono ? FONTS.metricMono : `600 16px ${FONT_SANS}`;
    ctx.fillStyle = cell.mono ? '#7DD3FC' : '#F8FAFC';
    ctx.fillText(cell.value, cx + 14, cy + 33, cellTextMaxW);

    if (cell.sub) {
      ctx.font = `400 12px ${FONT_SANS}`;
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(cell.sub, cx + 14, cy + 59, cellTextMaxW);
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
  drawCrispGlassBox(ctx, innerX, y, layout.cardInnerWidth, lifestyleBoxH, {
    radius: 14,
    fill: '#101726',
    stroke: '#202B40',
    topHighlight: '#2B3A54',
  });
  let ly = y + 14;
  ctx.font = `600 13px ${FONT_SANS}`;
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('日常活动、运动习惯与吃喝情况', innerX + 14, ly);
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

  // Goal timeline check box
  const isFast = model.expectationStatus === 'unrealistic_fast';
  const expectationBoxH = 82 + layout.wrapped.expectationDetailLines.length * 25 + 18;
  drawCrispGlassBox(ctx, innerX, y, layout.cardInnerWidth, expectationBoxH, {
    radius: 16,
    fill: isFast ? '#221A0E' : '#0D211B',
    stroke: isFast ? '#B4781A' : '#1E6E54',
    topHighlight: isFast ? '#F59E0B' : '#34D399',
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

  // Daily difficulty & FitLab willingness box
  const resistancePalette =
    model.resistanceLevel === 'high'
      ? {
          fill: '#23121A',
          stroke: '#8F2B48',
          topHighlight: '#FB7185',
          badgeFill: '#4C1829',
          badgeText: '#FECDD3',
        }
      : model.resistanceLevel === 'medium'
        ? {
            fill: '#1F1A10',
            stroke: '#8B651D',
            topHighlight: '#FBBF24',
            badgeFill: '#423012',
            badgeText: '#FDE68A',
          }
        : {
            fill: '#0D201A',
            stroke: '#1E684E',
            topHighlight: '#34D399',
            badgeFill: '#123A2C',
            badgeText: '#A7F3D0',
          };

  const resistanceTagsTotalH = layout.wrapped.resistanceTagLines.reduce(
    (sum, lines) => sum + lines.length * 22 + 6,
    0,
  );
  const resistanceBoxH =
    54 + layout.wrapped.fitLabLines.length * 22 + 12 + resistanceTagsTotalH + 16;

  drawCrispGlassBox(ctx, innerX, y, layout.cardInnerWidth, resistanceBoxH, {
    radius: 16,
    fill: resistancePalette.fill,
    stroke: resistancePalette.stroke,
    topHighlight: resistancePalette.topHighlight,
  });

  ctx.font = `700 16px ${FONT_SANS}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('日常配合难度与贝果 FitLab 记录意愿', innerX + 16, y + 18);

  ctx.font = `700 13.5px ${FONT_SANS}`;
  const rLabel = `配合难度：${model.resistanceLevelLabel}`;
  const rBadgeW = ctx.measureText(rLabel).width + 22;
  const rBadgeX = innerX + layout.cardInnerWidth - 16 - rBadgeW;
  drawRoundedRectPath(ctx, rBadgeX, y + 14, rBadgeW, 26, 13);
  ctx.fillStyle = resistancePalette.badgeFill;
  ctx.fill();
  ctx.fillStyle = resistancePalette.badgeText;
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

  // ==================== ZONE 3: SAFETY & SORE AREAS ====================
  drawCrispGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.safetyCardHeight, {
    radius: 22,
    fill: '#0C1220',
    stroke: '#222D44',
    topHighlight: '#334260',
  });

  y = cursorY + layout.cardInnerPad;
  drawSectionHeading(ctx, innerX, y, '02', '身体安全与伤病留意点');
  y += 36 + 14;

  drawCrispGlassBox(ctx, innerX, y, layout.cardInnerWidth, 52, {
    radius: 14,
    fill: '#0E2920',
    stroke: '#247A5C',
    topHighlight: '#34D399',
  });
  ctx.font = `700 16.5px ${FONT_SANS}`;
  ctx.fillStyle = '#A7F3D0';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✓ ${model.safetySummaryLine}`, innerX + 18, y + 26.5);
  ctx.textBaseline = 'top';

  y += 52 + 14;

  const jointBoxH =
    24 +
    layout.wrapped.jointAreasLines.length * 24 +
    (layout.wrapped.jointNotesLines.length > 0
      ? 10 + layout.wrapped.jointNotesLines.length * 22
      : 0) +
    18;
  drawCrispGlassBox(ctx, innerX, y, layout.cardInnerWidth, jointBoxH, {
    radius: 14,
    fill: '#121A2C',
    stroke: '#23304A',
    topHighlight: '#304163',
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

  // ==================== ZONE 4: 5 AGREED CLAUSES ====================
  drawCrispGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.clausesCardHeight, {
    radius: 22,
    fill: '#0C1220',
    stroke: '#222D44',
    topHighlight: '#334260',
  });

  y = cursorY + layout.cardInnerPad;
  drawSectionHeading(
    ctx,
    innerX,
    y,
    '03',
    `已阅读并同意的上课约定（${model.modeBadge} · 5/5 逐条勾选）`,
  );
  y += 36 + 16;

  layout.wrapped.clauseLayouts.forEach((clauseLayout, idx) => {
    drawCrispGlassBox(ctx, innerX, y, layout.cardInnerWidth, clauseLayout.height, {
      radius: 14,
      fill: '#111828',
      stroke: '#233048',
      topHighlight: '#2E3F5E',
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
  drawCrispGlassBox(ctx, x0, cursorY, layout.cardWidth, layout.disclaimerHeight, {
    radius: 16,
    fill: '#0D1322',
    stroke: '#1E293B',
    topHighlight: '#2B3A54',
  });

  let dy = cursorY + 18;
  ctx.font = FONTS.disclaimer;
  ctx.fillStyle = '#94A3B8';
  for (const line of layout.wrapped.disclaimerLines) {
    ctx.fillText(line, x0 + 24, dy);
    dy += 22;
  }

  const exported = await exportCanvasToArtifactUrl(canvas);
  const safeNameSegment =
    model.clientName.replace(/[^\u4e00-\u9fa5A-Za-z0-9_-]/g, '') || '学员';
  const fileName = `姜贝果课前评估-${safeNameSegment}-${model.digestCode}.png`;

  return {
    imageUrl: exported.imageUrl,
    isObjectUrl: exported.isObjectUrl,
    sizeBytes: exported.sizeBytes,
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
