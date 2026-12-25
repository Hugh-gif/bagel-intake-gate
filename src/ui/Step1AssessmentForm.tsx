import {
  ASSESSMENT_BOUNDS,
  type ActivityLevel,
  type AssessmentAuditResult,
  type BiologicalSex,
  type DiningOutFrequency,
  type FitLabComplianceLevel,
  type ProteinIntakeHabit,
  type VisualBodyFatRange,
} from '../core';
import {
  GlassCard,
  IconAlertTriangle,
  IconArrowRight,
  IconCheck,
  IconShieldCheck,
  SectionHeader,
  StatusBadge,
} from './GlassPrimitives';
import {
  FEMALE_BODY_FAT_OPTIONS,
  GOAL_DIRECTION_LABELS,
  MALE_BODY_FAT_OPTIONS,
  RESISTANCE_LEVEL_LABELS,
  formatNumberWithComma,
} from './PosterCanvasRenderer';

export interface Step1FormDraft {
  clientName: string;
  sex: BiologicalSex;
  age: string;
  heightCm: string;
  currentWeightKg: string;
  targetWeightKg: string;
  expectedWeeks: string;
  visualBodyFatRange: VisualBodyFatRange;
  activityLevel: ActivityLevel;
  weeklyTrainingSessions: number;
  averageSleepHours: string;
  diningOutFrequency: DiningOutFrequency;
  proteinHabit: ProteinIntakeHabit;
  fitLabCompliance: FitLabComplianceLevel;
}

interface Step1AssessmentFormProps {
  draft: Step1FormDraft;
  auditResult: AssessmentAuditResult;
  onUpdateDraft: (patch: Partial<Step1FormDraft>) => void;
  onNextStep: () => void;
}

const ACTIVITY_CARDS: ReadonlyArray<{
  value: ActivityLevel;
  title: string;
  detail: string;
}> = [
  { value: 'sedentary', title: '久坐办公为主', detail: '日均步数 < 5,000，基本室内伏案' },
  { value: 'lightly_active', title: '轻度日常活动', detail: '日均 5,000–8,000 步或少量通勤步行' },
  { value: 'moderately_active', title: '中度日常活动', detail: '日常站立走动较多或已有规律运动' },
  { value: 'very_active', title: '高强度活动量', detail: '体力工作或每周高频中高强度训练' },
];

const DINING_CARDS: ReadonlyArray<{
  value: DiningOutFrequency;
  title: string;
  detail: string;
}> = [
  { value: 'rarely', title: '极少外食', detail: '每周 ≤ 1 次，基本自炊或可控餐食' },
  { value: 'sometimes', title: '偶尔外食', detail: '每周 2–3 次堂食或外卖' },
  { value: 'often', title: '高频外食/外卖', detail: '每周 4–6 次，隐性油脂控制较难' },
  { value: 'almost_daily', title: '几乎顿顿外食/应酬', detail: '每周 ≥ 7 次，餐饮环境变动大' },
];

const PROTEIN_CARDS: ReadonlyArray<{
  value: ProteinIntakeHabit;
  title: string;
  detail: string;
}> = [
  {
    value: 'adequate',
    title: '日常蛋白摄入较稳定',
    detail: '每天能规律吃到肉、蛋、奶或豆制品',
  },
  {
    value: 'inconsistent',
    title: '蛋白摄入波动较大',
    detail: '常以面点/米饭等主食为主，蛋白时多时少',
  },
  {
    value: 'meat_averse_or_difficult',
    title: '日常排斥大量吃肉 / 蛋白摄入困难',
    detail: '胃口偏小或不喜顿顿吃肉，需要替代蛋白策略',
  },
];

const FITLAB_CARDS: ReadonlyArray<{
  value: FitLabComplianceLevel;
  title: string;
  detail: string;
}> = [
  {
    value: 'willing',
    title: '愿意配合持续记录',
    detail: '接受使用「贝果 FitLab」记录每日饮食、体重与睡眠恢复',
  },
  {
    value: 'hesitant',
    title: '略有顾虑，需磨合',
    detail: '担心工作繁忙难坚持，希望在教练引导下采用轻量记录方式',
  },
  {
    value: 'refuse',
    title: '排斥日常数据记录',
    detail: '不愿拍照或填报饮食体征（将显著影响远程精准调控效率）',
  },
];

const TRAINING_SESSION_PRESETS = [0, 1, 2, 3, 4, 5, 6] as const;

const MALE_TO_FEMALE_BF: Readonly<Record<string, VisualBodyFatRange>> = {
  male_under_12: 'female_under_20',
  male_12_15: 'female_20_24',
  male_16_20: 'female_25_29',
  male_21_25: 'female_30_34',
  male_26_30: 'female_35_39',
  male_over_30: 'female_over_40',
};

const FEMALE_TO_MALE_BF: Readonly<Record<string, VisualBodyFatRange>> = {
  female_under_20: 'male_under_12',
  female_20_24: 'male_12_15',
  female_25_29: 'male_16_20',
  female_30_34: 'male_21_25',
  female_35_39: 'male_26_30',
  female_over_40: 'male_over_30',
};

export function Step1AssessmentForm({
  draft,
  auditResult,
  onUpdateDraft,
  onNextStep,
}: Step1AssessmentFormProps) {
  const trimmedName = draft.clientName.trim();
  const isNameValid = trimmedName.length >= 1 && trimmedName.length <= 24;
  const canProceed = isNameValid && auditResult.ok;

  const fieldErrorMap = new Map<string, string>();
  if (!auditResult.ok) {
    for (const err of auditResult.errors) {
      fieldErrorMap.set(err.field, err.message);
    }
  }

  const bodyFatOptions =
    draft.sex === 'male' ? MALE_BODY_FAT_OPTIONS : FEMALE_BODY_FAT_OPTIONS;

  const handleSexChange = (nextSex: BiologicalSex) => {
    if (nextSex === draft.sex) {
      return;
    }
    const mappedRange =
      nextSex === 'female'
        ? (MALE_TO_FEMALE_BF[draft.visualBodyFatRange] ?? 'female_25_29')
        : (FEMALE_TO_MALE_BF[draft.visualBodyFatRange] ?? 'male_21_25');

    onUpdateDraft({
      sex: nextSex,
      visualBodyFatRange: mappedRange,
    });
  };

  return (
    <div className="space-y-5">
      {/* Section 1.1: Identity & Core Biometrics */}
      <GlassCard className="space-y-5 p-4 sm:p-6">
        <SectionHeader
          index="01"
          title="基础体征与阶段目标"
          subtitle="数据仅在当前设备本地内存计算，用于核对代谢基线与目标周期合理性。"
        />

        {/* Client Name + Biological Sex */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="input-client-name"
                className="text-xs font-medium text-slate-300"
              >
                称呼 / 昵称 <span className="text-rose-400">*</span>
              </label>
              <span className="font-mono text-[11px] tabular-nums text-slate-500">
                {draft.clientName.length}/24
              </span>
            </div>
            <input
              id="input-client-name"
              type="text"
              maxLength={24}
              value={draft.clientName}
              onChange={(e) => onUpdateDraft({ clientName: e.target.value })}
              placeholder="例如：阿林 / 微信昵称"
              autoComplete="off"
              className="glass-input min-h-[46px] w-full rounded-xl px-3.5 py-2.5 text-[16px] placeholder:text-slate-500"
            />
            {!isNameValid ? (
              <p className="text-xs text-amber-300/90">
                请输入 1–24 字的称呼，将显示在确认长图顶部供教练核对。
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-300">
              生理性别（用于 BMR 公式与体脂参考）
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['male', 'female'] as const).map((sexOption) => {
                const active = draft.sex === sexOption;
                return (
                  <button
                    key={sexOption}
                    type="button"
                    id={`sex-${sexOption}`}
                    onClick={() => handleSexChange(sexOption)}
                    className={`min-h-[46px] rounded-xl border text-sm font-medium transition ${
                      active
                        ? 'border-cyan-400/45 bg-cyan-400/16 text-cyan-100'
                        : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                    }`}
                  >
                    {sexOption === 'male' ? '男性' : '女性'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Numeric Inputs Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <NumericField
            id="input-age"
            label="年龄"
            unit="岁"
            value={draft.age}
            placeholder={`${ASSESSMENT_BOUNDS.age.min}–${ASSESSMENT_BOUNDS.age.max}`}
            inputMode="numeric"
            error={fieldErrorMap.get('age')}
            onChange={(val) => onUpdateDraft({ age: val })}
          />
          <NumericField
            id="input-height"
            label="身高"
            unit="cm"
            value={draft.heightCm}
            placeholder={`${ASSESSMENT_BOUNDS.heightCm.min}–${ASSESSMENT_BOUNDS.heightCm.max}`}
            inputMode="decimal"
            error={fieldErrorMap.get('heightCm')}
            onChange={(val) => onUpdateDraft({ heightCm: val })}
          />
          <NumericField
            id="input-current-weight"
            label="当前体重"
            unit="kg"
            value={draft.currentWeightKg}
            placeholder={`${ASSESSMENT_BOUNDS.currentWeightKg.min}–${ASSESSMENT_BOUNDS.currentWeightKg.max}`}
            inputMode="decimal"
            error={fieldErrorMap.get('currentWeightKg')}
            onChange={(val) => onUpdateDraft({ currentWeightKg: val })}
          />
          <NumericField
            id="input-target-weight"
            label="目标体重"
            unit="kg"
            value={draft.targetWeightKg}
            placeholder={`${ASSESSMENT_BOUNDS.targetWeightKg.min}–${ASSESSMENT_BOUNDS.targetWeightKg.max}`}
            inputMode="decimal"
            error={fieldErrorMap.get('targetWeightKg')}
            onChange={(val) => onUpdateDraft({ targetWeightKg: val })}
          />
          <NumericField
            id="input-expected-weeks"
            label="期望达成周数"
            unit="周"
            value={draft.expectedWeeks}
            placeholder={`${ASSESSMENT_BOUNDS.expectedWeeks.min}–${ASSESSMENT_BOUNDS.expectedWeeks.max}`}
            inputMode="numeric"
            error={fieldErrorMap.get('expectedWeeks')}
            onChange={(val) => onUpdateDraft({ expectedWeeks: val })}
          />
          <NumericField
            id="input-sleep-hours"
            label="日均睡眠时长"
            unit="小时"
            value={draft.averageSleepHours}
            placeholder={`${ASSESSMENT_BOUNDS.averageSleepHours.min}–${ASSESSMENT_BOUNDS.averageSleepHours.max}`}
            inputMode="decimal"
            error={fieldErrorMap.get('averageSleepHours')}
            onChange={(val) => onUpdateDraft({ averageSleepHours: val })}
          />
        </div>
      </GlassCard>

      {/* Section 1.2: Visual Body Fat Range Cards (Sex-Specific) */}
      <GlassCard className="space-y-4 p-4 sm:p-6">
        <SectionHeader
          index="02"
          title={`视觉体脂区间参考（${draft.sex === 'male' ? '男性特征' : '女性特征'}）`}
          subtitle="无需体脂秤数据，请对照当下镜中自然放松状态选择最接近的一档。"
        />

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {bodyFatOptions.map((option) => {
            const selected = draft.visualBodyFatRange === option.value;
            return (
              <button
                key={option.value}
                type="button"
                id={`bf-${option.value}`}
                onClick={() => onUpdateDraft({ visualBodyFatRange: option.value })}
                className={`min-h-[76px] rounded-xl border p-3.5 text-left transition ${
                  selected
                    ? 'border-cyan-400/50 bg-cyan-400/14 shadow-glass-sm'
                    : 'border-white/[0.08] bg-white/[0.025] hover:border-white/15 hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold tabular-nums text-slate-100">
                      {option.rangeLabel}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                        selected
                          ? 'bg-cyan-400/20 text-cyan-200'
                          : 'bg-white/[0.07] text-slate-300'
                      }`}
                    >
                      {option.tag}
                    </span>
                  </div>
                  {selected ? (
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                      <IconCheck className="h-3 w-3" />
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {option.cue}
                </p>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Section 1.3: Execution Context & FitLab Compliance */}
      <GlassCard className="space-y-5 p-4 sm:p-6">
        <SectionHeader
          index="03"
          title="日常执行条件与记录配合度摸底"
          subtitle="如实填写生活约束，帮助教练提前预判执行阻力并制定可持续方案。"
        />

        {/* Weekly Training Sessions */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">
              每周可稳定投入训练次数
            </span>
            <span className="font-mono text-xs tabular-nums text-cyan-300">
              {draft.weeklyTrainingSessions} 次 / 周
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {TRAINING_SESSION_PRESETS.map((count) => {
              const active = draft.weeklyTrainingSessions === count;
              return (
                <button
                  key={count}
                  type="button"
                  id={`train-freq-${count}`}
                  onClick={() => onUpdateDraft({ weeklyTrainingSessions: count })}
                  className={`min-h-[44px] rounded-xl border font-mono text-sm font-semibold tabular-nums transition ${
                    active
                      ? 'border-cyan-400/50 bg-cyan-400/18 text-cyan-100'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
          {fieldErrorMap.get('weeklyTrainingSessions') ? (
            <p className="text-xs text-rose-300">
              {fieldErrorMap.get('weeklyTrainingSessions')}
            </p>
          ) : null}
        </div>

        {/* Daily Activity Level */}
        <OptionCardGroup
          label="日常活动量档位（不含专项力量训练）"
          value={draft.activityLevel}
          options={ACTIVITY_CARDS}
          columns={2}
          onChange={(val) => onUpdateDraft({ activityLevel: val })}
        />

        {/* Dining Out Frequency */}
        <OptionCardGroup
          label="外食 / 外卖 / 应酬频率"
          value={draft.diningOutFrequency}
          options={DINING_CARDS}
          columns={2}
          onChange={(val) => onUpdateDraft({ diningOutFrequency: val })}
        />

        {/* Protein Intake Habit */}
        <OptionCardGroup
          label="日常蛋白质摄入习惯"
          value={draft.proteinHabit}
          options={PROTEIN_CARDS}
          columns={1}
          onChange={(val) => onUpdateDraft({ proteinHabit: val })}
        />

        {/* FitLab Compliance */}
        <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
          <div>
            <span className="text-xs font-semibold text-slate-200">
              贝果 FitLab 日常数据记录配合意愿
            </span>
            <p className="mt-0.5 text-xs text-slate-400">
              科学周期调整依赖真实饮食、体重波动与睡眠恢复反馈，而非凭感觉猜测。
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {FITLAB_CARDS.map((item) => {
              const active = draft.fitLabCompliance === item.value;
              const isRefuse = item.value === 'refuse';
              return (
                <button
                  key={item.value}
                  type="button"
                  id={`fitlab-${item.value}`}
                  onClick={() => onUpdateDraft({ fitLabCompliance: item.value })}
                  className={`min-h-[56px] rounded-xl border px-3.5 py-3 text-left transition ${
                    active
                      ? isRefuse
                        ? 'border-rose-400/50 bg-rose-500/16 text-rose-100'
                        : 'border-cyan-400/50 bg-cyan-400/14 text-slate-100'
                      : 'border-white/[0.08] bg-white/[0.025] text-slate-300 hover:border-white/15 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{item.title}</span>
                    {active ? (
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          isRefuse
                            ? 'bg-rose-400 text-slate-950'
                            : 'bg-cyan-400 text-slate-950'
                        }`}
                      >
                        <IconCheck className="h-3 w-3" />
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {item.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </GlassCard>

      {/* Section 1.4: Real-time Physiological Feasibility & Resistance Audit Preview */}
      {auditResult.ok ? (
        <GlassCard
          tone={
            auditResult.report.expectationStatus === 'unrealistic_fast'
              ? 'amber'
              : 'default'
          }
          className="space-y-4 p-4 sm:p-6"
        >
          <SectionHeader
            index="04"
            title="课前实时审计预览"
            subtitle="以下结果由本地生理算法实时核算，用于课前预期对齐。"
            rightSlot={
              <StatusBadge
                tone={
                  auditResult.report.expectationStatus === 'unrealistic_fast'
                    ? 'amber'
                    : 'emerald'
                }
              >
                {auditResult.report.expectationStatus === 'unrealistic_fast'
                  ? '预期过快 · 需面谈校准'
                  : '预期处于生理安全区间'}
              </StatusBadge>
            }
          />

          {/* TDEE Reference Range */}
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-400">
                TDEE 日常总消耗参考区间
              </span>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                BMR 基础代谢约 {formatNumberWithComma(auditResult.report.bmrKcal)} kcal
              </span>
            </div>
            <p
              id="audit-tdee-range"
              className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 font-mono text-[22px] font-bold tracking-tight tabular-nums text-cyan-200 sm:text-3xl"
            >
              <span>
                {formatNumberWithComma(auditResult.report.tdeeRangeKcal.min)} –{' '}
                {formatNumberWithComma(auditResult.report.tdeeRangeKcal.max)}
              </span>
              <span className="whitespace-nowrap text-xs font-normal text-slate-400 sm:text-sm">
                kcal / 天
              </span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              仅作排课能量基线参考，具体宏量营养素调控方案于正式合作后在贝果 FitLab 内动态下发。
            </p>
          </div>

          {/* Physiological Timeline Feasibility */}
          <div
            id="audit-expectation-card"
            className={`rounded-xl border p-4 ${
              auditResult.report.expectationStatus === 'unrealistic_fast'
                ? 'border-amber-400/40 bg-amber-500/12'
                : 'border-emerald-400/25 bg-emerald-500/[0.08]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {auditResult.report.expectationStatus === 'unrealistic_fast' ? (
                  <IconAlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
                ) : (
                  <IconShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
                )}
                <span className="text-sm font-semibold text-slate-100">
                  目标周期生理可行性（{GOAL_DIRECTION_LABELS[auditResult.report.goalDirection]}）
                </span>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-200">
                期望 {draft.expectedWeeks} 周 vs 科学建议{' '}
                {auditResult.report.recommendedWeeksRange.min}–
                {auditResult.report.recommendedWeeksRange.max} 周
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200/90 sm:text-sm">
              {auditResult.report.expectationSummary}
            </p>
            {auditResult.report.expectationStatus === 'unrealistic_fast' ? (
              <p className="mt-2 text-xs text-amber-200/90">
                说明：该预警不会阻断您进入下一步，但会在发给姜教练的确认长图上醒目标记「预期过快·需面谈校准」，便于首课前直接对齐真实节奏。
              </p>
            ) : null}
          </div>

          {/* Execution Resistance Rating & Tags */}
          <div className="rounded-xl border border-white/10 bg-black/25 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-100">
                执行阻力评级与关键制约点
              </span>
              <StatusBadge
                tone={
                  auditResult.report.resistanceLevel === 'high'
                    ? 'crimson'
                    : auditResult.report.resistanceLevel === 'medium'
                      ? 'amber'
                      : 'emerald'
                }
              >
                {RESISTANCE_LEVEL_LABELS[auditResult.report.resistanceLevel]}
              </StatusBadge>
            </div>

            {auditResult.report.resistanceTags.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {auditResult.report.resistanceTags.map((tag) => (
                  <li
                    key={tag.code}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs leading-snug ${
                      tag.severity === 'high'
                        ? 'border-rose-400/35 bg-rose-500/14 text-rose-100'
                        : 'border-amber-400/30 bg-amber-400/10 text-amber-100'
                    }`}
                  >
                    {tag.label}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs leading-relaxed text-emerald-200/90">
                当前外食频率、睡眠恢复、蛋白摄入及贝果 FitLab 记录配合意愿均处于较佳状态，预期执行阻力较低。
              </p>
            )}
          </div>
        </GlassCard>
      ) : (
        <GlassCard tone="amber" className="space-y-2.5 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-amber-200">
            <IconAlertTriangle className="h-4 w-4 shrink-0" />
            <h3 className="text-sm font-semibold">请先修正超出合理范围的体征数值</h3>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-xs text-amber-100/90">
            {auditResult.errors.map((err) => (
              <li key={err.field}>{err.message}</li>
            ))}
          </ul>
        </GlassCard>
      )}

      {/* Next Step Action Bar */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          id="btn-step1-next"
          disabled={!canProceed}
          onClick={onNextStep}
          className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold transition sm:text-base ${
            canProceed
              ? 'bg-gradient-to-r from-cyan-400 to-sky-300 text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-105 active:scale-[0.99]'
              : 'cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500'
          }`}
        >
          <span>下一步：健康风险筛查与合作说明确认</span>
          <IconArrowRight className="h-4 w-4 shrink-0" />
        </button>

        {!canProceed ? (
          <p className="text-center text-xs text-slate-400">
            {!isNameValid
              ? '请先在上方填写您的称呼（1–24 字）后进入下一步。'
              : '请先修正标红字段，确保全部体征数值合法后进入下一步。'}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- Local Field Sub-Components ---------- */

interface NumericFieldProps {
  id: string;
  label: string;
  unit: string;
  value: string;
  placeholder: string;
  inputMode: 'numeric' | 'decimal';
  error?: string;
  onChange: (value: string) => void;
}

function NumericField({
  id,
  label,
  unit,
  value,
  placeholder,
  inputMode,
  error,
  onChange,
}: NumericFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-slate-300">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode={inputMode}
          step={inputMode === 'decimal' ? '0.5' : '1'}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`glass-input min-h-[46px] w-full rounded-xl py-2.5 pl-3 pr-11 font-mono text-[16px] tabular-nums placeholder:font-sans placeholder:text-xs placeholder:text-slate-500 ${
            error ? 'border-rose-400/60 focus:border-rose-400' : ''
          }`}
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-slate-400">
          {unit}
        </span>
      </div>
      {error ? <p className="text-[11px] leading-snug text-rose-300">{error}</p> : null}
    </div>
  );
}

interface OptionCardGroupProps<T extends string> {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; title: string; detail: string }>;
  columns: 1 | 2;
  onChange: (value: T) => void;
}

function OptionCardGroup<T extends string>({
  label,
  value,
  options,
  columns,
  onChange,
}: OptionCardGroupProps<T>) {
  return (
    <div className="space-y-2">
      <span className="block text-xs font-medium text-slate-300">{label}</span>
      <div
        className={`grid gap-2 ${
          columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`min-h-[54px] rounded-xl border px-3.5 py-2.5 text-left transition ${
                active
                  ? 'border-cyan-400/50 bg-cyan-400/14 text-slate-100'
                  : 'border-white/[0.08] bg-white/[0.025] text-slate-300 hover:border-white/15 hover:bg-white/[0.05]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{opt.title}</span>
                {active ? (
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                    <IconCheck className="h-3 w-3" />
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                {opt.detail}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
