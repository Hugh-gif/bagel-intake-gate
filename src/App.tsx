import { useEffect, useMemo, useRef, useState } from 'react';
import {
  areAllClausesAccepted,
  auditStep1Assessment,
  createInitialClauseAcceptance,
  evaluateParq,
  type ChronicJointArea,
  type ClauseId,
  type ParqQuestionId,
  type ServiceMode,
  type Step1AssessmentInput,
  type Step2GateInput,
} from './core';
import {
  GlassCard,
  SegmentedModeSwitch,
  StepProgressBar,
  VoidBackdrop,
} from './ui/GlassPrimitives';
import {
  renderAssessmentPosterPng,
  revokePosterArtifact,
  type PosterExportArtifact,
} from './ui/PosterCanvasRenderer';
import { PosterPreviewModal } from './ui/PosterPreviewModal';
import {
  Step1AssessmentForm,
  type Step1FormDraft,
} from './ui/Step1AssessmentForm';
import { Step2GateAndClauses } from './ui/Step2GateAndClauses';

function parseDraftNumber(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return Number.NaN;
  }
  return Number(trimmed);
}

const INITIAL_STEP1_DRAFT: Step1FormDraft = {
  clientName: '',
  sex: 'male',
  age: '29',
  heightCm: '175',
  currentWeightKg: '78',
  targetWeightKg: '70',
  expectedWeeks: '12',
  visualBodyFatRange: 'male_21_25',
  activityLevel: 'sedentary',
  weeklyTrainingSessions: 3,
  averageSleepHours: '7',
  diningOutFrequency: 'sometimes',
  proteinHabit: 'inconsistent',
  fitLabCompliance: 'willing',
};

function createInitialStep2(): Step2GateInput {
  return {
    parqAnswers: {},
    chronicJointAreas: [],
    chronicJointNotes: '',
    acceptedClauses: createInitialClauseAcceptance(),
  };
}

export function App() {
  const [serviceMode, setServiceMode] = useState<ServiceMode>('offline_1v1');
  const [step, setStep] = useState<1 | 2>(1);
  const [draft, setDraft] = useState<Step1FormDraft>(INITIAL_STEP1_DRAFT);
  const [step2, setStep2] = useState<Step2GateInput>(createInitialStep2);
  const [modeSwitchNotice, setModeSwitchNotice] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [posterArtifact, setPosterArtifact] =
    useState<PosterExportArtifact | null>(null);

  const activeArtifactRef = useRef<PosterExportArtifact | null>(null);
  activeArtifactRef.current = posterArtifact;

  useEffect(() => {
    return () => {
      revokePosterArtifact(activeArtifactRef.current);
    };
  }, []);

  const step1Input: Step1AssessmentInput = useMemo(
    () => ({
      clientName: draft.clientName.trim(),
      serviceMode,
      sex: draft.sex,
      age: parseDraftNumber(draft.age),
      heightCm: parseDraftNumber(draft.heightCm),
      currentWeightKg: parseDraftNumber(draft.currentWeightKg),
      visualBodyFatRange: draft.visualBodyFatRange,
      targetWeightKg: parseDraftNumber(draft.targetWeightKg),
      expectedWeeks: parseDraftNumber(draft.expectedWeeks),
      weeklyTrainingSessions: draft.weeklyTrainingSessions,
      averageSleepHours: parseDraftNumber(draft.averageSleepHours),
      activityLevel: draft.activityLevel,
      diningOutFrequency: draft.diningOutFrequency,
      proteinHabit: draft.proteinHabit,
      fitLabCompliance: draft.fitLabCompliance,
    }),
    [draft, serviceMode],
  );

  const auditResult = useMemo(
    () => auditStep1Assessment(step1Input),
    [step1Input],
  );

  const trimmedName = draft.clientName.trim();
  const canEnterStep2 =
    trimmedName.length >= 1 && trimmedName.length <= 24 && auditResult.ok;

  const handleModeChange = (nextMode: ServiceMode) => {
    if (nextMode === serviceMode) {
      return;
    }

    const hadModeClauseChecked =
      step2.acceptedClauses.c1 || step2.acceptedClauses.c2;

    setServiceMode(nextMode);
    setGenerateError(null);
    setStep2((prev) => ({
      ...prev,
      acceptedClauses: {
        ...prev.acceptedClauses,
        c1: false,
        c2: false,
      },
    }));

    if (step === 2 || hadModeClauseChecked) {
      setModeSwitchNotice(true);
    }
  };

  const handleUpdateDraft = (patch: Partial<Step1FormDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleAnswerParq = (questionId: ParqQuestionId, value: boolean) => {
    setGenerateError(null);
    setStep2((prev) => ({
      ...prev,
      parqAnswers: {
        ...prev.parqAnswers,
        [questionId]: value,
      },
    }));
  };

  const handleToggleJointArea = (area: ChronicJointArea) => {
    setStep2((prev) => {
      const exists = prev.chronicJointAreas.includes(area);
      return {
        ...prev,
        chronicJointAreas: exists
          ? prev.chronicJointAreas.filter((item) => item !== area)
          : [...prev.chronicJointAreas, area],
      };
    });
  };

  const handleClearJointAreas = () => {
    setStep2((prev) => ({
      ...prev,
      chronicJointAreas: [],
    }));
  };

  const handleChangeJointNotes = (notes: string) => {
    setStep2((prev) => ({
      ...prev,
      chronicJointNotes: notes.slice(0, 120),
    }));
  };

  const handleToggleClause = (clauseId: ClauseId) => {
    setGenerateError(null);
    setStep2((prev) => {
      const nextAccepted = {
        ...prev.acceptedClauses,
        [clauseId]: !prev.acceptedClauses[clauseId],
      };
      if (nextAccepted.c1 && nextAccepted.c2) {
        setModeSwitchNotice(false);
      }
      return {
        ...prev,
        acceptedClauses: nextAccepted,
      };
    });
  };

  const navigateStep = (targetStep: 1 | 2) => {
    if (targetStep === 2 && !canEnterStep2) {
      return;
    }
    setStep(targetStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClosePoster = () => {
    setPosterArtifact((prev) => {
      revokePosterArtifact(prev);
      return null;
    });
  };

  const handleGeneratePoster = () => {
    if (isGenerating || !auditResult.ok) {
      return;
    }

    const screeningResult = evaluateParq(step2.parqAnswers);
    if (
      !screeningResult.canGenerateProtocol ||
      !areAllClausesAccepted(serviceMode, step2.acceptedClauses)
    ) {
      return;
    }

    setIsGenerating(true);
    setGenerateError(null);

    const timestampISO = new Date().toISOString();

    window.requestAnimationFrame(() => {
      void (async () => {
        try {
          const artifact = await renderAssessmentPosterPng({
            mode: serviceMode,
            step1: step1Input,
            step2,
            report: auditResult.report,
            timestampISO,
          });
          setPosterArtifact((prev) => {
            revokePosterArtifact(prev);
            return artifact;
          });
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : '图片生成失败，请刷新页面后重试。';
          setGenerateError(message);
        } finally {
          setIsGenerating(false);
        }
      })();
    });
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip">
      <VoidBackdrop />

      <div className="mx-auto w-full max-w-2xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        {/* Top Brand Header + Global Service Mode Switch */}
        <header className="space-y-4">
          <GlassCard className="space-y-4 p-4 sm:p-6">
            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                姜贝果 · 私教课前评估与说明
              </h1>
              <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
                了解身体现状 · 确认运动安全 · 明确上课约定（填写内容不上传服务器，关掉网页即清空）
              </p>
            </div>

            <SegmentedModeSwitch
              mode={serviceMode}
              onChange={handleModeChange}
            />

            <StepProgressBar
              currentStep={step}
              canEnterStep2={canEnterStep2}
              onSelectStep={navigateStep}
            />
          </GlassCard>
        </header>

        {/* Main Active Step View */}
        <main className="mt-5">
          {step === 1 ? (
            <Step1AssessmentForm
              draft={draft}
              auditResult={auditResult}
              onUpdateDraft={handleUpdateDraft}
              onNextStep={() => navigateStep(2)}
            />
          ) : (
            <Step2GateAndClauses
              serviceMode={serviceMode}
              step2={step2}
              modeSwitchNotice={modeSwitchNotice}
              isGenerating={isGenerating}
              generateError={generateError}
              onAnswerParq={handleAnswerParq}
              onToggleJointArea={handleToggleJointArea}
              onClearJointAreas={handleClearJointAreas}
              onChangeJointNotes={handleChangeJointNotes}
              onToggleClause={handleToggleClause}
              onBackToStep1={() => navigateStep(1)}
              onGeneratePoster={handleGeneratePoster}
            />
          )}
        </main>

        {/* Privacy Footer */}
        <footer className="mt-8 border-t border-white/[0.07] pt-5 text-center text-[11px] leading-relaxed text-slate-500">
          <p>
            你填的所有信息只留在当前网页里，不上传任何服务器，关掉或刷新网页就会自动清空。
          </p>
        </footer>
      </div>

      {/* WeChat-Compatible HD Poster Preview Modal */}
      {posterArtifact ? (
        <PosterPreviewModal
          artifact={posterArtifact}
          onClose={handleClosePoster}
        />
      ) : null}
    </div>
  );
}

export default App;
