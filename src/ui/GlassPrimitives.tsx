import type { ReactNode } from 'react';
import type { ServiceMode } from '../core';

export function VoidBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="void-nebula pointer-events-none fixed inset-0 -z-10"
    />
  );
}

export type GlassTone = 'default' | 'subtle' | 'amber' | 'crimson' | 'emerald';

interface GlassCardProps {
  children: ReactNode;
  tone?: GlassTone;
  className?: string;
}

const TONE_CLASS_MAP: Record<GlassTone, string> = {
  default: 'glass-panel',
  subtle: 'glass-subpanel',
  amber: 'glass-amber',
  crimson: 'glass-crimson',
  emerald: 'glass-emerald',
};

export function GlassCard({
  children,
  tone = 'default',
  className = '',
}: GlassCardProps) {
  return (
    <div className={`rounded-2xl ${TONE_CLASS_MAP[tone]} ${className}`}>
      {children}
    </div>
  );
}

interface SectionHeaderProps {
  index: string;
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
}

export function SectionHeader({
  index,
  title,
  subtitle,
  rightSlot,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 min-w-[28px] items-center justify-center rounded-md border border-white/10 bg-white/[0.05] px-1.5 font-mono text-xs font-medium tabular-nums text-cyan-300">
            {index}
          </span>
          <h2 className="text-base font-semibold tracking-tight text-slate-100 sm:text-lg">
            {title}
          </h2>
        </div>
        {subtitle ? (
          <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
            {subtitle}
          </p>
        ) : null}
      </div>
      {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
    </div>
  );
}

export type BadgeTone = 'neutral' | 'cyan' | 'amber' | 'crimson' | 'emerald';

interface StatusBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const BADGE_TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'border-white/12 bg-white/[0.06] text-slate-200',
  cyan: 'border-cyan-400/30 bg-cyan-400/12 text-cyan-200',
  amber: 'border-amber-400/35 bg-amber-400/14 text-amber-200',
  crimson: 'border-rose-400/40 bg-rose-500/18 text-rose-200',
  emerald: 'border-emerald-400/35 bg-emerald-500/14 text-emerald-200',
};

export function StatusBadge({
  children,
  tone = 'neutral',
  className = '',
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none ${BADGE_TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

interface SegmentedModeSwitchProps {
  mode: ServiceMode;
  onChange: (nextMode: ServiceMode) => void;
}

export function SegmentedModeSwitch({
  mode,
  onChange,
}: SegmentedModeSwitchProps) {
  const options: ReadonlyArray<{
    value: ServiceMode;
    label: string;
    caption: string;
  }> = [
    {
      value: 'offline_1v1',
      label: '线下 1v1 私教',
      caption: '场馆当面带练 · 按课时约课',
    },
    {
      value: 'online_monthly',
      label: '线上月度定制指导',
      caption: '远程看视频盯饮食 · 按月跟进',
    },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="选择上课方式"
      className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/35 p-1.5"
    >
      {options.map((opt) => {
        const active = mode === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            id={`mode-switch-${opt.value}`}
            onClick={() => onChange(opt.value)}
            className={`min-h-[54px] rounded-xl px-3 py-2 text-left transition-all duration-150 ${
              active
                ? 'border border-cyan-300/35 bg-gradient-to-b from-cyan-400/20 to-indigo-400/12 text-white shadow-glass-sm'
                : 'border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-sm font-semibold tracking-tight">
                {opt.label}
              </span>
              {active ? (
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-400/25 text-cyan-200">
                  <IconCheck className="h-3 w-3" />
                </span>
              ) : null}
            </div>
            <p
              className={`mt-0.5 text-[11px] leading-snug ${
                active ? 'text-cyan-100/80' : 'text-slate-500'
              }`}
            >
              {opt.caption}
            </p>
          </button>
        );
      })}
    </div>
  );
}

interface StepProgressBarProps {
  currentStep: 1 | 2;
  canEnterStep2: boolean;
  onSelectStep: (step: 1 | 2) => void;
}

export function StepProgressBar({
  currentStep,
  canEnterStep2,
  onSelectStep,
}: StepProgressBarProps) {
  return (
    <nav aria-label="填写步骤" className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={() => onSelectStep(1)}
        className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
          currentStep === 1
            ? 'border-white/20 bg-white/[0.08] text-slate-100'
            : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
        }`}
      >
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums ${
            currentStep === 1
              ? 'bg-cyan-400 text-slate-950'
              : 'bg-emerald-400/20 text-emerald-300'
          }`}
        >
          {currentStep === 2 ? <IconCheck className="h-3.5 w-3.5" /> : '1'}
        </span>
        <span className="truncate text-xs font-medium sm:text-sm">
          1. 基本情况与目标
        </span>
      </button>

      <button
        type="button"
        disabled={!canEnterStep2}
        onClick={() => {
          if (canEnterStep2) {
            onSelectStep(2);
          }
        }}
        className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
          currentStep === 2
            ? 'border-white/20 bg-white/[0.08] text-slate-100'
            : canEnterStep2
              ? 'border-white/[0.07] bg-white/[0.02] text-slate-300 hover:bg-white/[0.05]'
              : 'cursor-not-allowed border-white/[0.05] bg-white/[0.015] text-slate-600'
        }`}
      >
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums ${
            currentStep === 2
              ? 'bg-cyan-400 text-slate-950'
              : 'bg-white/[0.08] text-slate-400'
          }`}
        >
          2
        </span>
        <span className="truncate text-xs font-medium sm:text-sm">
          2. 身体安全与上课约定
        </span>
      </button>
    </nav>
  );
}

/* ---------- Lightweight Inline SVG Icons (Zero Icon Library Dependency) ---------- */

interface IconProps {
  className?: string;
}

export function IconCheck({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4.5 10.5L8.25 14.25L15.75 6.25"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconAlertTriangle({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M10 3.2L17.4 16.2H2.6L10 3.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M10 8V11.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="10" cy="14" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function IconShieldAlert({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 3L4.5 6.2V11.8C4.5 16.5 7.7 20.4 12 21.6C16.3 20.4 19.5 16.5 19.5 11.8V6.2L12 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M12 8.2V12.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16" r="1" fill="currentColor" />
    </svg>
  );
}

export function IconShieldCheck({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 3L4.5 6.2V11.8C4.5 16.5 7.7 20.4 12 21.6C16.3 20.4 19.5 16.5 19.5 11.8V6.2L12 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M8.6 12.2L10.9 14.5L15.6 9.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconArrowRight({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4.5 10H15.5M15.5 10L10.75 5.25M15.5 10L10.75 14.75"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconArrowLeft({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M15.5 10H4.5M4.5 10L9.25 5.25M4.5 10L9.25 14.75"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconDownload({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M10 3.5V12.5M10 12.5L6.5 9M10 12.5L13.5 9M4 15.5H16"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconCopy({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="7"
        y="7"
        width="9"
        height="9"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M13 7V5.4C13 4.6 12.4 4 11.6 4H5.4C4.6 4 4 4.6 4 5.4V11.6C4 12.4 4.6 13 5.4 13H7"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function IconClose({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconImage({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="3"
        y="4"
        width="14"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="7.2" cy="8.2" r="1.2" fill="currentColor" />
      <path
        d="M4.5 14.2L8.4 10.6L11.2 13L13.5 11L15.8 14.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
