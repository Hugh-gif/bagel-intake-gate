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
  const parqResult = evaluateParq(step2.parqAnswers);
  const clauses = getClausesByMode(serviceMode);
  const acceptedCount = clauses.filter(
    (clause) => step2.acceptedClauses[clause.id] === true,
  ).length;
  const allClausesAccepted = areAllClausesAccepted(
    serviceMode,
    step2.acceptedClauses,
  );

  const isMedicalHold = parqResult.status === 'medical_hold';
  const canGenerate =
    parqResult.canGenerateProtocol && allClausesAccepted && !isGenerating;

  const flaggedQuestions = PARQ_QUESTIONS.filter((q) =>
    parqResult.flaggedIds.includes(q.id),
  );

  return (
    <div className="space-y-5">
      {/* Mode Switch Re-Confirmation Notice */}
      {modeSwitchNotice ? (
        <GlassCard
          tone="amber"
          className="flex items-start gap-3 p-4"
        >
          <IconAlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div className="space-y-1">
            <p
              id="mode-switch-notice"
              className="text-sm font-semibold text-amber-100"
            >
              服务模式已切换，请重新核对并勾选对应周期条款
            </p>
            <p className="text-xs leading-relaxed text-amber-200/85">
              当前已切换为「{SERVICE_MODE_LABELS[serviceMode]}」，第 1、2 条服务规则已同步更新并重置为未勾选状态，请逐条重新确认。
            </p>
          </div>
        </GlassCard>
      ) : null}

      {/* Block A: PAR-Q+ 7-Question Clinical Red-Line Screening */}
      <GlassCard className="space-y-4 p-4 sm:p-6">
        <SectionHeader
          index="01"
          title="PAR-Q+ 国际通用运动风险红线筛查（7 项）"
          subtitle="请结合真实健康状况逐题作答，默认不预设任何选项；任意 1 题选「是」即触发临床安全红线拦截。"
          rightSlot={
            <StatusBadge
              tone={
                isMedicalHold
                  ? 'crimson'
                  : parqResult.status === 'cleared'
                    ? 'emerald'
                    : 'neutral'
              }
            >
              <span className="font-mono tabular-nums">
                {isMedicalHold
                  ? `已拦截（${parqResult.flaggedIds.length} 项阳性）`
                  : parqResult.status === 'cleared'
                    ? '7 / 7 已通过'
                    : `已答 ${7 - parqResult.unansweredIds.length} / 7`}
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
                        Q{question.order}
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

        {/* PAR-Q+ Evaluation Status Banner */}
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
                  已触发临床运动风险红线拦截（一票否决）
                </h3>
                <p className="text-xs font-medium text-rose-200/95 sm:text-sm">
                  触发临床运动风险红线，暂不进入商业私教签约排课流程，请先线下就医取得临床运动许可。
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-rose-400/25 bg-black/30 p-3 text-xs leading-relaxed text-rose-100/90">
              <p className="font-semibold text-rose-200">
                已触发阳性条目（{flaggedQuestions.length} 项）：
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {flaggedQuestions.map((q) => (
                  <li key={q.id}>
                    Q{q.order}（{q.category}）
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs leading-relaxed text-rose-100/90 sm:text-sm">
              {parqResult.advisoryMessage}
            </p>
          </div>
        ) : parqResult.status === 'cleared' ? (
          <div
            id="parq-cleared-banner"
            className="glass-emerald flex items-start gap-3 rounded-xl p-3.5"
          >
            <IconShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-emerald-100">
                PAR-Q+ 7 项临床红线筛查全部通过（7/7 否）
              </p>
              <p className="text-xs leading-relaxed text-emerald-200/80">
                {parqResult.advisoryMessage}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-black/25 px-3.5 py-3 text-xs leading-relaxed text-slate-300">
            <span className="font-mono font-semibold tabular-nums text-cyan-300">
              尚余 {parqResult.unansweredIds.length} / 7 项未作答：
            </span>
            {parqResult.advisoryMessage}
          </div>
        )}
      </GlassCard>

      {/* Block B: Chronic Joint Discomfort & Focus Notes */}
      <GlassCard className="space-y-4 p-4 sm:p-6">
        <SectionHeader
          index="02"
          title="既往慢性关节劳损与动作不适记录"
          subtitle="此项不触发拦截，将同步至确认长图的「首课评估重点关注栏」，便于提前规避受限动作角度。"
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
            无明显慢性不适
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
              补充说明（选填，例如深蹲弹响、久坐腰酸、既往旧伤等）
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
            placeholder="例如：右膝深蹲过 90 度偶发轻微弹响，无急性疼痛；长期伏案右肩前侧偏紧。"
            className="glass-input w-full resize-none rounded-xl px-3.5 py-2.5 text-[16px] leading-relaxed placeholder:text-sm placeholder:text-slate-500"
          />
        </div>
      </GlassCard>

      {/* Block C: 5 Dynamic Service Clauses — Strict Individual Checkbox Confirmation (NO Select-All) */}
      <GlassCard className="space-y-4 p-4 sm:p-6">
        <SectionHeader
          index="03"
          title="服务说明与合作边界逐项确认"
          subtitle={`当前模式：${SERVICE_MODE_LABELS[serviceMode]}。为确保权责透明，请逐条阅读并独立勾选全部 5 项说明。`}
          rightSlot={
            <StatusBadge tone={allClausesAccepted ? 'emerald' : 'cyan'}>
              <span id="clauses-count-badge" className="font-mono tabular-nums">
                已确认 {acceptedCount} / 5 项
              </span>
            </StatusBadge>
          }
        />

        <div className="space-y-3">
          {clauses.map((clause, index) => {
            const checked = step2.acceptedClauses[clause.id] === true;
            const scopeLabel =
              clause.modeScope === 'common'
                ? '通用边界'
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
                          点击此卡片独立勾选确认本条说明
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

      {/* Error feedback if canvas rendering encounters an unexpected environment issue */}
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
            <span>触发临床运动风险红线 · 已锁定长图生成，请先线下就医评估</span>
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
                {isGenerating
                  ? '正在高清渲染评估确认长图...'
                  : '生成课前评估与确认长图'}
              </span>
            </button>

            {!canGenerate && !isGenerating ? (
              <p className="text-center text-xs text-slate-400">
                {parqResult.status === 'incomplete'
                  ? `还需完成 ${parqResult.unansweredIds.length} 项 PAR-Q+ 筛查问答`
                  : ''}
                {parqResult.status === 'incomplete' && !allClausesAccepted
                  ? '，且'
                  : ''}
                {!allClausesAccepted
                  ? `还需独立勾选剩余 ${5 - acceptedCount} 项服务边界条款`
                  : ''}
                后即可生成高清确认长图。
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
          <span>返回第 1 步修改评估信息</span>
        </button>
      </div>
    </div>
  );
}
