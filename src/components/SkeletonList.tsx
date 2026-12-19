import { Database, Loader2 } from 'lucide-react';

interface SkeletonListProps {
  message?: string;
}

export function SkeletonList({
  message = 'Regelsituaties laden uit de database...',
}: SkeletonListProps) {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <div className="flex items-center justify-center gap-2.5 rounded-xl border border-[#d8e4d9] bg-[#edf4ee] px-4 py-3 text-sm font-medium text-[#1f4d2b]">
        <Loader2 className="h-4 w-4 animate-spin text-[#2f7a32]" />
        <Database className="h-4 w-4 text-[#2f7a32]" />
        <span>{message}</span>
      </div>

      {[1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="rounded-xl border border-[#d8e4d9] bg-white p-5 shadow-2xs animate-pulse space-y-3"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="h-6 w-28 rounded-full bg-[#edf4ee]" />
              <div className="h-5 w-48 rounded bg-slate-200" />
            </div>
            <div className="h-4 w-24 rounded bg-slate-100" />
          </div>
          <div className="space-y-2 pt-1">
            <div className="h-3.5 w-full rounded bg-slate-100" />
            <div className="h-3.5 w-5/6 rounded bg-slate-100" />
          </div>
          <div className="rounded-lg bg-[#edf4ee]/70 p-3 space-y-2">
            <div className="h-3.5 w-36 rounded bg-[#d8e4d9]" />
            <div className="h-3.5 w-4/5 rounded bg-[#d8e4d9]/70" />
          </div>
        </div>
      ))}
    </div>
  );
}
