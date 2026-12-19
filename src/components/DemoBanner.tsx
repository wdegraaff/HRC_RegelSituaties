import { FlaskConical, RotateCcw } from 'lucide-react';

interface DemoBannerProps {
  onReset: () => void;
}

export function DemoBanner({ onReset }: DemoBannerProps) {
  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-950">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            <strong>Lokale Testmodus actief</strong> — gegevens worden alleen in deze browser
            opgeslagen (geen Google Sheet gekoppeld). Beheerwachtwoord:{' '}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono font-semibold">
              demo123
            </code>
          </span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100 cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          Reset testdata
        </button>
      </div>
    </div>
  );
}
