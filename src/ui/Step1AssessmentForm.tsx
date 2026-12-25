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
  { value: 'sedentary', title: '基本坐着办公', detail: '每天大概走不到 5,000 步，平时多在室内' },
  { value: 'lightly_active', title: '日常少量走动', detail: '每天走 5,000–8,000 步，上下班有少量步行' },
  { value: 'moderately_active', title: '平时走动比较多', detail: '日常站立走动多，或者已经有规律运动习惯' },
  { value: 'very_active', title: '日常体力消耗大', detail: '体力活动为主，或每周多次中高强度运动' },
];

const DINING_CARDS: ReadonlyArray<{
  value: DiningOutFrequency;
  title: string;
  detail: string;
}> = [
  { value: 'rarely', title: '基本自己做饭', detail: '每周外食不超过 1 次，平时吃什么比较可控' },
  { value: 'sometimes', title: '偶尔外卖或下馆子', detail: '每周大概 2–3 次在外面吃或点外卖' },
  { value: 'often', title: '经常外食或外卖', detail: '每周 4–6 次外卖或聚餐，油盐比较难控制' },
  { value: 'almost_daily', title: '几乎顿顿外食或应酬', detail: '每周 7 次以上在外吃饭，饭局变动比较多' },
];

const PROTEIN_CARDS: ReadonlyArray<{
  value: ProteinIntakeHabit;
  title: string;
  detail: string;
}> = [
  {
    value: 'adequate',
    title: '平时爱吃肉蛋奶，每顿都有',
    detail: '鸡鸭鱼牛瘦肉、鸡蛋或牛奶豆制品，每天基本都吃得上',
  },
  {
    value: 'inconsistent',
    title: '正常吃，但吃不多',
    detail: '平时米面主食占得多一些，肉蛋奶吃得不太稳定',
  },
  {
    value: 'meat_averse_or_difficult',
    title: '不太爱吃肉，吃多了觉得腻或顶得慌',
    detail: '胃口偏小或不爱顿顿啃肉，需要更容易吃进去的蛋白搭配方式',
  },
];

const FITLAB_CARDS: ReadonlyArray<{
  value: FitLabComplianceLevel;
  title: string;
  detail: string;
}> = [
  {
    value: 'willing',
    title: '没问题，愿意配合记录',
    detail: '平时顺手记一下三餐、体重变化和睡眠情况，方便教练及时帮我调计划',
  },
  {
    value: 'hesitant',
    title: '尽量记，忙起来怕偶尔忘',
    detail: '愿意配合试试，前期希望教练教我用最省事的记法慢慢养成习惯',
  },
  {
    value: 'refuse',
    title: '不想记，觉得每天记录太麻烦',
    detail: '不太想每天拍照或填记录（教练后续会很难帮你精细调整饮食和进度）',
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
      {/* Section 1.1: Basic Info & Goal */}
      <GlassCard className="space-y-5 p-4 sm:p-6">
        <SectionHeader
          index="01"
          title="基本情况与目标"
          subtitle="你填的数字只在手机本地计算，用来帮你看看每天大约消耗多少热量、目标时间定得合不合理。"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="input-client-name"
                className="text-xs font-medium text-slate-300"
              >
                怎么称呼你？ <span className="text-rose-400">*</span>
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
              placeholder="比如：阿林 / 你的微信昵称"
              autoComplete="off"
              className="glass-input min-h-[46px] w-full rounded-xl px-3.5 py-2.5 text-[16px] placeholder:text-slate-500"
            />
            {!isNameValid ? (
              <p className="text-xs text-amber-300/90">
                请填一个 1–24 字的称呼，会印在最后给教练看的确认图顶部。
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-300">
              性别（用来估算日常热量消耗与匹配体型选项）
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
                    {sexOption === 'male' ? '男生' : '女生'}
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
            unit="厘米"
            value={draft.heightCm}
            placeholder={`${ASSESSMENT_BOUNDS.heightCm.min}–${ASSESSMENT_BOUNDS.heightCm.max}`}
            inputMode="decimal"
            error={fieldErrorMap.get('heightCm')}
            onChange={(val) => onUpdateDraft({ heightCm: val })}
          />
          <NumericField
            id="input-current-weight"
            label="目前体重"
            unit="公斤"
            value={draft.currentWeightKg}
            placeholder={`${ASSESSMENT_BOUNDS.currentWeightKg.min}–${ASSESSMENT_BOUNDS.currentWeightKg.max}`}
            inputMode="decimal"
            error={fieldErrorMap.get('currentWeightKg')}
            onChange={(val) => onUpdateDraft({ currentWeightKg: val })}
          />
          <NumericField
            id="input-target-weight"
            label="目标体重"
            unit="公斤"
            value={draft.targetWeightKg}
            placeholder={`${ASSESSMENT_BOUNDS.targetWeightKg.min}–${ASSESSMENT_BOUNDS.targetWeightKg.max}`}
            inputMode="decimal"
            error={fieldErrorMap.get('targetWeightKg')}
            onChange={(val) => onUpdateDraft({ targetWeightKg: val })}
          />
          <NumericField
            id="input-expected-weeks"
            label="想用几周达成"
            unit="周"
            value={draft.expectedWeeks}
            placeholder={`${ASSESSMENT_BOUNDS.expectedWeeks.min}–${ASSESSMENT_BOUNDS.expectedWeeks.max}`}
            inputMode="numeric"
            error={fieldErrorMap.get('expectedWeeks')}
            onChange={(val) => onUpdateDraft({ expectedWeeks: val })}
          />
          <NumericField
            id="input-sleep-hours"
            label="平时每天睡多久"
            unit="小时"
            value={draft.averageSleepHours}
            placeholder={`${ASSESSMENT_BOUNDS.averageSleepHours.min}–${ASSESSMENT_BOUNDS.averageSleepHours.max}`}
            inputMode="decimal"
            error={fieldErrorMap.get('averageSleepHours')}
            onChange={(val) => onUpdateDraft({ averageSleepHours: val })}
          />
        </div>
      </GlassCard>

      {/* Section 1.2: Visual Body Type Selection */}
      <GlassCard className="space-y-4 p-4 sm:p-6">
        <SectionHeader
          index="02"
          title={`目前体型大概属于哪一类？（${draft.sex === 'male' ? '男生参考' : '女生参考'}）`}
          subtitle="不用专门测体脂，对照平时照镜子的状态选最接近的一项就可以。"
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

      {/* Section 1.3: Daily Routine, Eating & FitLab Recording */}
      <GlassCard className="space-y-5 p-4 sm:p-6">
        <SectionHeader
          index="03"
          title="平时作息、吃喝与记录习惯"
          subtitle="如实选最接近自己生活节奏的选项，方便教练提前帮你避开不好坚持的坑。"
        />

        {/* Weekly Training Sessions */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">
              每周大概能抽出几天来训练？
            </span>
            <span className="font-mono text-xs tabular-nums text-cyan-300">
              每周 {draft.weeklyTrainingSessions} 次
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
          label="平时工作和生活走动多不多？（不算专门去健身）"
          value={draft.activityLevel}
          options={ACTIVITY_CARDS}
          columns={2}
          onChange={(val) => onUpdateDraft({ activityLevel: val })}
        />

        {/* Dining Out Frequency */}
        <OptionCardGroup
          label="平时点外卖、下馆子或应酬多不多？"
          value={draft.diningOutFrequency}
          options={DINING_CARDS}
          columns={2}
          onChange={(val) => onUpdateDraft({ diningOutFrequency: val })}
        />

        {/* Protein Intake Habit */}
        <OptionCardGroup
          label="平时吃肉、鸡蛋、牛奶这类蛋白质的习惯怎么样？"
          value={draft.proteinHabit}
          options={PROTEIN_CARDS}
          columns={1}
          onChange={(val) => onUpdateDraft({ proteinHabit: val })}
        />

        {/* FitLab Compliance */}
        <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
          <div>
            <span className="text-xs font-semibold leading-relaxed text-slate-200">
              平时愿不愿意用教练的「贝果 FitLab」小工具随手记一下每天吃喝和体重？
            </span>
            <p className="mt-0.5 text-xs text-slate-400">
              帮你调饮食和训练不能靠猜，随手记一下能让教练根据你的实际变化及时调整。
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

      {/* Section 1.4: Instant Plain-Chinese Evaluation Card */}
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
            title="课前评估小预览"
            subtitle="以下结果根据你刚才填的情况在本地自动算出，帮你提前对一下预期和节奏。"
            rightSlot={
              <StatusBadge
                tone={
                  auditResult.report.expectationStatus === 'unrealistic_fast'
                    ? 'amber'
                    : 'emerald'
                }
              >
                {auditResult.report.expectationStatus === 'unrealistic_fast'
                  ? '时间定得偏紧 · 建议面谈再聊'
                  : '目标时间比较稳妥'}
              </StatusBadge>
            }
          />

          {/* Daily Calorie Estimate */}
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-400">
                每天大约消耗热量
              </span>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                基础代谢估算约 {formatNumberWithComma(auditResult.report.bmrKcal)} 千卡
              </span>
            </div>
            <p
              id="audit-tdee-range"
              className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 font-mono text-[22px] font-bold tracking-tight tabular-nums text-cyan-200 sm:text-3xl"
            >
              <span>
                {formatNumberWithComma(auditResult.report.tdeeRangeKcal.min)} ~{' '}
                {formatNumberWithComma(auditResult.report.tdeeRangeKcal.max)}
              </span>
              <span className="whitespace-nowrap text-xs font-normal text-slate-400 sm:text-sm">
                千卡
              </span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              这只是根据身高体重估算的日常消耗参考；具体每天怎么吃、吃多少，正式开始后会在贝果 FitLab 里根据你的身体反馈随时调整。
            </p>
          </div>

          {/* Goal Timeline Check */}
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
                  目标时间合不合理（{GOAL_DIRECTION_LABELS[auditResult.report.goalDirection]}）
                </span>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-200">
                期望 {draft.expectedWeeks} 周 vs 建议{' '}
                {auditResult.report.recommendedWeeksRange.min} ~{' '}
                {auditResult.report.recommendedWeeksRange.max} 周
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200/90 sm:text-sm">
              {auditResult.report.expectationSummary}
            </p>
            {auditResult.report.expectationStatus === 'unrealistic_fast' ? (
              <p className="mt-2 text-xs text-amber-200/90">
                说明：这不会拦着你进入下一步，只是会在最后给姜教练看的确认图上标出来，方便第一节课前咱们当面聊聊怎么定更顺手。
              </p>
            ) : null}
          </div>

          {/* Everyday Difficulty Level & Tags */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-100">
                日常配合难度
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
                平时作息、吃喝习惯和配合记录意愿都很不错，跟着练起来会比较顺手。
              </p>
            )}
          </div>
        </GlassCard>
      ) : (
        <GlassCard tone="amber" className="space-y-2.5 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-amber-200">
            <IconAlertTriangle className="h-4 w-4 shrink-0" />
            <h3 className="text-sm font-semibold">请先改一下超出正常范围的数字</h3>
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
          <span>下一步：核对身体安全与上课约定</span>
          <IconArrowRight className="h-4 w-4 shrink-0" />
        </button>

        {!canProceed ? (
          <p className="text-center text-xs text-slate-400">
            {!isNameValid
              ? '请先在上面填一下怎么称呼你（1–24 字），就可以进入下一步。'
              : '请先改一下标红的数字，全部填好就可以进入下一步。'}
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
          className={`glass-input min-h-[46px] w-full rounded-xl py-2.5 pl-3 pr-12 font-mono text-[16px] tabular-nums placeholder:font-sans placeholder:text-xs placeholder:text-slate-500 ${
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
