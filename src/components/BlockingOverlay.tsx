import { Loader2 } from 'lucide-react';
import type { ProgressState } from '../types';

interface BlockingOverlayProps {
  progress: ProgressState | null;
}

export function BlockingOverlay({ progress }: BlockingOverlayProps) {
  if (!progress) return null;

  const hasPercent = typeof progress.percent === 'number' && !Number.isNaN(progress.percent);
  const clampedPercent = hasPercent ? Math.max(0, Math.min(100, Math.round(progress.percent!))) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] px-4"
      role="alertdialog"
      aria-busy="true"
      aria-live="assertive"
      aria-label={progress.message}
    >
      <div className="flex flex-col items-center gap-3 rounded-xl border border-[#d8e4d9] bg-white px-7 py-6 text-center shadow-xl max-w-sm w-full">
        <Loader2 className="h-9 w-9 animate-spin text-[#2f7a32]" />
        <p className="text-base font-semibold text-[#1e2a1f]">{progress.message}</p>

        {progress.detail && <p className="text-xs text-slate-600">{progress.detail}</p>}

        {hasPercent && (
          <div className="w-full space-y-1.5 pt-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#edf4ee]">
              <div
                className="h-full rounded-full bg-[#2f7a32] transition-all duration-300"
                style={{ width: `${clampedPercent}%` }}
              />
            </div>
            <p className="text-[11px] font-medium text-[#2f7a32]">{clampedPercent}%</p>
          </div>
        )}

        <p className="text-[11px] text-slate-500 pt-1">
          Sluit dit venster niet af terwijl de gegevens worden verwerkt.
        </p>
      </div>
    </div>
  );
}
