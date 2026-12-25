import { useEffect, useState } from 'react';
import {
  IconCheck,
  IconClose,
  IconCopy,
  IconDownload,
  StatusBadge,
} from './GlassPrimitives';
import {
  formatFileSize,
  type PosterExportArtifact,
} from './PosterCanvasRenderer';

interface PosterPreviewModalProps {
  artifact: PosterExportArtifact;
  onClose: () => void;
}

export function PosterPreviewModal({
  artifact,
  onClose,
}: PosterPreviewModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleCopyDigest = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(artifact.digestCode);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = artifact.digestCode;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleDesktopDownload = () => {
    const link = document.createElement('a');
    link.href = artifact.imageUrl;
    link.download = artifact.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      id="poster-preview-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poster-modal-title"
      className="fixed inset-0 z-50 flex flex-col bg-void-950/92 backdrop-blur-xl"
    >
      {/* Top Sticky Header & WeChat Long-Press Guidance Banner */}
      <header className="shrink-0 border-b border-white/10 bg-void-900/90">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h2
              id="poster-modal-title"
              className="truncate text-sm font-semibold text-slate-100 sm:text-base"
            >
              课前评估确认图已生成
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <StatusBadge tone="cyan" className="font-mono tabular-nums">
                记录编号 {artifact.digestCode}
              </StatusBadge>
              <span
                id="poster-size-badge"
                className="font-mono text-[11px] tabular-nums text-slate-400"
              >
                {artifact.pixelWidth} × {artifact.pixelHeight} ·{' '}
                {formatFileSize(artifact.sizeBytes)}
              </span>
            </div>
          </div>

          <button
            type="button"
            id="btn-close-modal-top"
            aria-label="关闭确认图预览"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-slate-200 transition hover:bg-white/[0.12]"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        {/* High-Contrast WeChat WebView Long-Press Save Hint */}
        <div className="border-t border-amber-400/25 bg-amber-400/15 px-4 py-2.5 text-center">
          <p
            id="wechat-longpress-hint"
            className="mx-auto max-w-2xl text-xs font-semibold leading-snug text-amber-100 sm:text-sm"
          >
            在微信里直接长按下面这张图，点「保存到手机」，发给姜教练就可以啦
          </p>
        </div>
      </header>

      {/* Scrollable HD Image Viewport */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto max-w-[540px]">
          <img
            id="poster-preview-img"
            src={artifact.imageUrl}
            alt="姜贝果私教课前评估确认图"
            className="poster-saveable-img block h-auto w-full rounded-2xl border border-white/15 shadow-2xl"
          />
          <p className="mt-3 text-center text-xs text-slate-400">
            这张图在你的设备本地生成，不会上传服务器，关掉或刷新网页就会清空记录。
          </p>
        </div>
      </div>

      {/* Bottom Sticky Action Controls */}
      <footer className="shrink-0 border-t border-white/10 bg-void-900/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            id="btn-copy-digest"
            onClick={handleCopyDigest}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 text-xs font-medium text-slate-100 transition hover:bg-white/[0.12] sm:text-sm"
          >
            {copied ? (
              <>
                <IconCheck className="h-4 w-4 text-emerald-300" />
                <span className="text-emerald-200">已复制编号</span>
              </>
            ) : (
              <>
                <IconCopy className="h-4 w-4 text-cyan-300" />
                <span>复制记录编号</span>
              </>
            )}
          </button>

          <button
            type="button"
            id="btn-download-poster"
            onClick={handleDesktopDownload}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-300 px-3 text-xs font-semibold text-slate-950 transition hover:brightness-105 sm:text-sm"
          >
            <IconDownload className="h-4 w-4 shrink-0" />
            <span>下载高清长图</span>
          </button>

          <button
            type="button"
            id="btn-close-modal"
            onClick={onClose}
            className="col-span-2 flex min-h-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-white sm:col-span-1 sm:text-sm"
          >
            返回修改
          </button>
        </div>
      </footer>
    </div>
  );
}
