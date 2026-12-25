import {
  PARQ_QUESTIONS,
  areAllClausesAccepted,
  evaluateParq,
  getClausesByMode,
  type ChronicJointArea,
  type ClauseId,
  type ParqQuestionId,
  type ServiceMode,
  type Step2GateInput,
} from '../core';
import {
  GlassCard,
  IconAlertTriangle,
  IconArrowLeft,
  IconCheck,
  IconImage,
  IconShieldAlert,
  IconShieldCheck,
  SectionHeader,
  StatusBadge,
} from './GlassPrimitives';
import { CHRONIC_JOINT_LABELS, SERVICE_MODE_LABELS } from './PosterCanvasRenderer';

interface Step2GateAndClausesProps {
  serviceMode: ServiceMode;
  step2: Step2GateInput;
  modeSwitchNotice: boolean;
  isGenerating: boolean;
  generateError: string | null;
  onAnswerParq: (questionId: ParqQuestionId, value: boolean) => void;
  onToggleJointArea: (area: ChronicJointArea) => void;
  onClearJointAreas: () => void;
  onChangeJointNotes: (notes: string) => void;
  onToggleClause: (clauseId: ClauseId) => void;
  onBackToStep1: () => void;
  onGeneratePoster: () => void;
}

const JOINT_AREA_ORDER: readonly ChronicJointArea[] = [
  'cervical_spine',
  'shoulder',
  'elbow_wrist',
  'lumbar_spine',
  'hip',
  'knee',
  'ankle_foot',
];

export function Step2GateAndClauses({
  serviceMode,
  step2,
  modeSwitchNotice,
  isGenerating,
  generateError,
  onAnswerParq,
  onToggleJointArea,
  onClearJointAreas,
  onChangeJointNotes,
  onToggleClause,
  onBackToStep1,
  onGeneratePoster,
}: Step2GateAndClausesProps) {
  const screeningResult = evaluateParq(step2.parqAnswers);
  const clauses = getClausesByMode(serviceMode);
  const acceptedCount = clauses.filter(
    (clause) => step2.acceptedClauses[clause.id] === true,
  ).length;
  const allClausesAccepted = areAllClausesAccepted(
    serviceMode,
    step2.acceptedClauses,
  );

  const isMedicalHold = screeningResult.status === 'medical_hold';
  const canGenerate =
    screeningResult.canGenerateProtocol && allClausesAccepted && !isGenerating;

  const flaggedQuestions = PARQ_QUESTIONS.filter((q) =>
    screeningResult.flaggedIds.includes(q.id),
  );

  return (
    <div className="space-y-5">
      {/* Mode Switch Re-Confirmation Notice */}
      {modeSwitchNotice ? (
        <GlassCard tone="amber" className="flex items-start gap-3 p-4">
          <IconAlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div className="space-y-1">
            <p
              id="mode-switch-notice"
              className="text-sm font-semibold text-amber-100"
            >
              上课方式已经切换，请重新核对并勾选第 1、2 条约定
            </p>
            <p className="text-xs leading-relaxed text-amber-200/85">
              现在选的是「{SERVICE_MODE_LABELS[serviceMode]}」，前两条约定的内容已经更新并取消了勾选，请重新看一遍再打勾。
            </p>
          </div>
        </GlassCard>
      ) : null}

      {/* Block A: Pre-Exercise Health Check (7 Plain Questions) */}
      <GlassCard className="space-y-4 p-4 sm:p-6">
        <SectionHeader
          index="01"
          title="运动前身体健康核对（请如实选择 是 或 否）"
          subtitle="请按真实情况逐题选择，页面不会默认帮你选；只要有一项选了「是」，为了安全会先建议你去医院让医生确认。"
          rightSlot={
            <StatusBadge
              tone={
                isMedicalHold
                  ? 'crimson'
                  : screeningResult.status === 'cleared'
                    ? 'emerald'
                    : 'neutral'
              }
            >
              <span className="font-mono tabular-nums">
                {isMedicalHold
                  ? `需先问医生（${screeningResult.flaggedIds.length} 项选「是」）`
                  : screeningResult.status === 'cleared'
                    ? '7 / 7 项均选「否」'
                    : `已选 ${7 - screeningResult.unansweredIds.length} / 7 题`}
              </span>
            </StatusBadge>
          }
        />

        <div className="space-y-3">
          {PARQ_QUESTIONS.map((question) => {
            const answer = step2.parqAnswers[question.id];
            const isYes = answer === true;
            const isNo = answer === false;
            return (
              <div
                key={question.id}
                className={`rounded-xl border p-3.5 transition ${
                  isYes
                    ? 'border-rose-400/50 bg-rose-500/12'
                    : isNo
                      ? 'border-emerald-400/20 bg-white/[0.03]'
                      : 'border-white/[0.08] bg-white/[0.025]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold tabular-nums text-cyan-300">
                        第 {question.order} 题
                      </span>
                      <span className="rounded bg-white/[0.07] px-1.5 py-0.5 text-[11px] text-slate-300">
                        {question.category}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-100">
                      {question.text}
                    </p>
                  </div>

                  <div className="grid shrink-0 grid-cols-2 gap-2 sm:w-44">
                    <button
                      type="button"
                      id={`parq-${question.id}-yes`}
                      aria-pressed={isYes}
                      onClick={() => onAnswerParq(question.id, true)}
                      className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold transition ${
                        isYes
                          ? 'border-rose-400/70 bg-rose-500/30 text-rose-100 shadow-sm'
                          : 'border-white/10 bg-black/30 text-slate-300 hover:border-rose-400/35 hover:text-rose-200'
                      }`}
                    >
                      是
                    </button>
                    <button
                      type="button"
                      id={`parq-${question.id}-no`}
                      aria-pressed={isNo}
                      onClick={() => onAnswerParq(question.id, false)}
                      className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold transition ${
                        isNo
                          ? 'border-emerald-400/60 bg-emerald-500/22 text-emerald-100 shadow-sm'
                          : 'border-white/10 bg-black/30 text-slate-300 hover:border-emerald-400/35 hover:text-emerald-200'
                      }`}
                    >
                      否
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Health Screening Status Banner */}
        {isMedicalHold ? (
          <div
            id="parq-medical-hold-panel"
            role="alert"
            className="glass-crimson space-y-3 rounded-2xl p-4 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <IconShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-rose-300" />
              <div className="space-y-1.5">
                <h3 className="text-base font-semibold text-rose-100">
                  先停一下，建议先让医生确认运动安全
                </h3>
                <p className="text-xs leading-relaxed text-rose-100/95 sm:text-sm">
                  {screeningResult.advisoryMessage}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-rose-400/25 bg-black/30 p-3 text-xs leading-relaxed text-rose-100/90">
              <p className="font-semibold text-rose-200">
                你选了「是」的项目（{flaggedQuestions.length} 项）：
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {flaggedQuestions.map((q) => (
                  <li key={q.id}>
                    第 {q.order} 题（{q.category}）
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : screeningResult.status === 'cleared' ? (
          <div
            id="parq-cleared-banner"
            className="glass-emerald flex items-start gap-3 rounded-xl p-3.5"
          >
            <IconShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-emerald-100">
                7 项身体健康核对都选了「否」，可以继续往下确认
              </p>
              <p className="text-xs leading-relaxed text-emerald-200/80">
                {screeningResult.advisoryMessage}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-black/25 px-3.5 py-3 text-xs leading-relaxed text-slate-300">
            <span className="font-mono font-semibold tabular-nums text-cyan-300">
              还有 {screeningResult.unansweredIds.length} / 7 题没选：
            </span>
            {screeningResult.advisoryMessage}
          </div>
        )}
      </GlassCard>

      {/* Block B: Everyday Soreness & Past Injuries */}
      <GlassCard className="space-y-4 p-4 sm:p-6">
        <SectionHeader
          index="02"
          title="平时身体哪里容易酸痛，或者以前受过伤？"
          subtitle="没有就选「目前没有明显不舒服」，选填补充说明方便第一节课重点帮你留意，不会拦着生成确认图。"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            id="joint-none"
            aria-pressed={step2.chronicJointAreas.length === 0}
            onClick={onClearJointAreas}
            className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
              step2.chronicJointAreas.length === 0
                ? 'border-emerald-400/50 bg-emerald-500/18 text-emerald-100'
                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
            }`}
          >
            目前没有明显不舒服
          </button>

          {JOINT_AREA_ORDER.map((area) => {
            const selected = step2.chronicJointAreas.includes(area);
            return (
              <button
                key={area}
                type="button"
                id={`joint-${area}`}
                aria-pressed={selected}
                onClick={() => onToggleJointArea(area)}
                className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                  selected
                    ? 'border-amber-400/50 bg-amber-400/16 text-amber-100'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06]'
                }`}
              >
                {CHRONIC_JOINT_LABELS[area]}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="input-joint-notes"
              className="text-xs font-medium text-slate-300"
            >
              补充说明（选填，比如深蹲膝盖响、久坐腰酸、以前崴过脚等）
            </label>
            <span className="font-mono text-[11px] tabular-nums text-slate-500">
              {step2.chronicJointNotes.length}/120
            </span>
          </div>
          <textarea
            id="input-joint-notes"
            rows={3}
            maxLength={120}
            value={step2.chronicJointNotes}
            onChange={(e) => onChangeJointNotes(e.target.value)}
            placeholder="比如：右膝深蹲蹲深了偶尔会响，不疼；平时久坐腰有点酸。"
            className="glass-input w-full resize-none rounded-xl px-3.5 py-2.5 text-[16px] leading-relaxed placeholder:text-sm placeholder:text-slate-500"
          />
        </div>
      </GlassCard>

      {/* Block C: 5 Everyday Coaching Agreements — Strict Individual Checkbox (NO Select-All) */}
      <GlassCard className="space-y-4 p-4 sm:p-6">
        <SectionHeader
          index="03"
          title="上课约定逐条确认"
          subtitle={`当前方式：${SERVICE_MODE_LABELS[serviceMode]}。为了避免后面产生误会，请把下面 5 条都看清楚并分别打勾。`}
          rightSlot={
            <StatusBadge tone={allClausesAccepted ? 'emerald' : 'cyan'}>
              <span id="clauses-count-badge" className="font-mono tabular-nums">
                已确认 {acceptedCount} / 5 条
              </span>
            </StatusBadge>
          }
        />

        <div className="space-y-3">
          {clauses.map((clause, index) => {
            const checked = step2.acceptedClauses[clause.id] === true;
            const scopeLabel =
              clause.modeScope === 'common'
                ? '通用约定'
                : clause.modeScope === 'offline_1v1'
                  ? '线下 1v1 专属'
                  : '线上包月专属';

            return (
              <button
                key={clause.id}
                type="button"
                role="checkbox"
                id={`clause-check-${clause.id}`}
                aria-checked={checked}
                onClick={() => onToggleClause(clause.id)}
                className={`block w-full rounded-xl border p-4 text-left transition ${
                  checked
                    ? 'border-emerald-400/45 bg-emerald-500/[0.09] shadow-glass-sm'
                    : 'border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.045]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                      checked
                        ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                        : 'border-white/25 bg-black/40 text-transparent'
                    }`}
                  >
                    <IconCheck className="h-4 w-4" />
                  </span>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-400">
                          0{index + 1}
                        </span>
                        <span className="text-sm font-semibold text-slate-100">
                          {clause.title}
                        </span>
                      </div>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                          clause.modeScope === 'common'
                            ? 'border-white/10 bg-white/[0.05] text-slate-400'
                            : 'border-cyan-400/30 bg-cyan-400/12 text-cyan-200'
                        }`}
                      >
                        {scopeLabel}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-300/90 sm:text-[13px]">
                      {clause.content}
                    </p>

                    <div className="pt-0.5 text-[11px] font-medium">
                      {checked ? (
                        <span className="text-emerald-300">[已阅读并同意]</span>
                      ) : (
                        <span className="text-slate-500">
                          点这里单独勾选同意这条约定
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {generateError ? (
        <GlassCard tone="crimson" className="p-4 text-xs text-rose-100">
          {generateError}
        </GlassCard>
      ) : null}

      {/* Bottom Action Area */}
      <div className="space-y-3 pt-1">
        {isMedicalHold ? (
          <div
            id="generate-blocked-medical-hold"
            role="status"
            className="glass-crimson flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-center text-sm font-semibold text-rose-100"
          >
            <IconShieldAlert className="h-5 w-5 shrink-0 text-rose-300" />
            <span>上面有选「是」的项目，为了安全暂不能生成确认图，请先问问医生</span>
          </div>
        ) : (
          <>
            <button
              type="button"
              id="btn-generate-poster"
              disabled={!canGenerate}
              onClick={onGeneratePoster}
              className={`flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold transition sm:text-base ${
                canGenerate
                  ? 'bg-gradient-to-r from-cyan-400 to-emerald-300 text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-105 active:scale-[0.99]'
                  : 'cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500'
              }`}
            >
              <IconImage className="h-4 w-4 shrink-0" />
              <span>
                {isGenerating ? '正在生成高清确认图...' : '生成课前评估确认图'}
              </span>
            </button>

            {!canGenerate && !isGenerating ? (
              <p className="text-center text-xs text-slate-400">
                {screeningResult.status === 'incomplete'
                  ? `还差 ${screeningResult.unansweredIds.length} 道健康核对题没选`
                  : ''}
                {screeningResult.status === 'incomplete' && !allClausesAccepted
                  ? '，另外'
                  : ''}
                {!allClausesAccepted
                  ? `还有 ${5 - acceptedCount} 条上课约定没打勾`
                  : ''}
                ，全部选完就能生成确认图啦。
              </p>
            ) : null}
          </>
        )}

        <button
          type="button"
          id="btn-step2-back"
          onClick={onBackToStep1}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07] hover:text-white sm:text-sm"
        >
          <IconArrowLeft className="h-4 w-4 shrink-0" />
          <span>返回上一步修改基本情况</span>
        </button>
      </div>
    </div>
  );
}
