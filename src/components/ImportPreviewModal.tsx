import { Check, Circle, FileJson, Loader2, Upload, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  LUSSEN,
  type CreateSituationInput,
  type ImportConflictMode,
  type RuleSituation,
} from '../types';
import { formatLusHoleBadge } from '../utils/filtering';
import { analyzeImportMatches } from '../utils/jsonImport';

interface ImportPreviewModalProps {
  fileName: string;
  items: CreateSituationInput[];
  existingSituations: RuleSituation[];
  isBusy: boolean;
  onClose: () => void;
  onConfirmImport: (
    items: CreateSituationInput[],
    conflictMode: ImportConflictMode
  ) => Promise<boolean>;
}

export function ImportPreviewModal({
  fileName,
  items,
  existingSituations,
  isBusy,
  onClose,
  onConfirmImport,
}: ImportPreviewModalProps) {
  const [conflictMode, setConflictMode] = useState<ImportConflictMode>('update');

  const { newCount, matchCount, matchedFlags } = useMemo(
    () => analyzeImportMatches(items, existingSituations),
    [items, existingSituations]
  );

  const lusBreakdown = useMemo(() => {
    const counts = { A: 0, B: 0, C: 0, PAR3: 0, ALGEMEEN: 0 };
    for (const item of items) {
      counts[item.lus] += 1;
    }
    return counts;
  }, [items]);

  const activeCount =
    conflictMode === 'skip' ? newCount : items.length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/55 backdrop-blur-[1px] p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="JSON importeren"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        className="my-4 w-full max-w-2xl rounded-2xl border border-[#d8e4d9] bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-[#1f4d2b] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileJson className="h-5 w-5 shrink-0 text-white/90" />
            <div className="min-w-0">
              <h2 className="truncate text-sm sm:text-base font-bold">
                Regelsituaties importeren
              </h2>
              <p className="truncate text-xs text-white/75">{fileName}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="Sluiten"
            className="rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/25 disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="rounded-xl border border-[#d8e4d9] bg-[#f7faf7] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#1e2a1f]">
                {items.length} {items.length === 1 ? 'situatie' : 'situaties'} gevonden in bestand
              </span>
              <div className="flex flex-wrap gap-1.5">
                {LUSSEN.map((l) =>
                  lusBreakdown[l.id] > 0 ? (
                    <span
                      key={l.id}
                      className="rounded-full bg-[#edf4ee] border border-[#bdd9bf] px-2.5 py-0.5 text-xs font-semibold text-[#1f4d2b]"
                    >
                      {l.label}: {lusBreakdown[l.id]}
                    </span>
                  ) : null
                )}
              </div>
            </div>

            {matchCount > 0 && (
              <div className="space-y-2 border-t border-[#d8e4d9] pt-2.5">
                <p className="text-xs font-semibold text-[#1f4d2b]">
                  {matchCount}{' '}
                  {matchCount === 1
                    ? 'situatie komt overeen met een al opgeslagen item'
                    : 'situaties komen overeen met al opgeslagen items'}{' '}
                  (zelfde lus, hole en titel/tekst). Wat wil je daarmee doen?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <label
                    className={`flex items-start gap-2 rounded-lg border p-2.5 cursor-pointer ${
                      conflictMode === 'update'
                        ? 'border-[#2f7a32] bg-[#edf4ee] text-[#1f4d2b]'
                        : 'border-[#d8e4d9] bg-white text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="conflictMode"
                      checked={conflictMode === 'update'}
                      disabled={isBusy}
                      onChange={() => setConflictMode('update')}
                      className="mt-0.5 accent-[#2f7a32]"
                    />
                    <div>
                      <div className="font-bold">Bestaande bijwerken</div>
                      <div className="text-[11px] opacity-80">
                        Vult eerdere versie aan met nieuwe regel/uitleg
                      </div>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-2 rounded-lg border p-2.5 cursor-pointer ${
                      conflictMode === 'skip'
                        ? 'border-[#2f7a32] bg-[#edf4ee] text-[#1f4d2b]'
                        : 'border-[#d8e4d9] bg-white text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="conflictMode"
                      checked={conflictMode === 'skip'}
                      disabled={isBusy}
                      onChange={() => setConflictMode('skip')}
                      className="mt-0.5 accent-[#2f7a32]"
                    />
                    <div>
                      <div className="font-bold">Overslaan</div>
                      <div className="text-[11px] opacity-80">
                        Alleen {newCount} nieuwe toevoegen
                      </div>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-2 rounded-lg border p-2.5 cursor-pointer ${
                      conflictMode === 'add'
                        ? 'border-[#2f7a32] bg-[#edf4ee] text-[#1f4d2b]'
                        : 'border-[#d8e4d9] bg-white text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="conflictMode"
                      checked={conflictMode === 'add'}
                      disabled={isBusy}
                      onChange={() => setConflictMode('add')}
                      className="mt-0.5 accent-[#2f7a32]"
                    />
                    <div>
                      <div className="font-bold">Als nieuw toevoegen</div>
                      <div className="text-[11px] opacity-80">
                        Maakt extra kaarten aan
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Preview lijst */}
          <div className="max-h-72 overflow-y-auto divide-y divide-[#edf4ee] rounded-xl border border-[#d8e4d9]">
            {items.map((item, idx) => {
              const isMatch = matchedFlags[idx];
              const skipped = isMatch && conflictMode === 'skip';
              const updated = isMatch && conflictMode === 'update';
              const titleText =
                item.title ||
                (item.situation.length > 85
                  ? `${item.situation.slice(0, 85).trim()}…`
                  : item.situation);

              return (
                <div
                  key={idx}
                  className={`flex items-start justify-between gap-3 px-3.5 py-2.5 text-xs ${
                    skipped ? 'bg-slate-50 opacity-55' : 'bg-white'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#1f4d2b] px-2 py-0.5 text-[11px] font-semibold text-white">
                        {formatLusHoleBadge(item.lus, item.hole)}
                      </span>
                      {updated && (
                        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-900">
                          Wordt bijgewerkt
                        </span>
                      )}
                      {skipped && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                          Overgeslagen
                        </span>
                      )}
                      {!isMatch && (
                        <span className="rounded-full bg-[#edf4ee] px-2 py-0.5 text-[10px] font-semibold text-[#1f4d2b]">
                          Nieuw
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-[#1e2a1f] truncate">{titleText}</div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                    <span
                      className={`inline-flex items-center gap-0.5 text-[11px] ${
                        item.rule_applied ? 'text-[#2f7a32] font-medium' : 'text-slate-400'
                      }`}
                    >
                      {item.rule_applied ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Circle className="h-2.5 w-2.5" />
                      )}
                      Regel
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 text-[11px] ${
                        item.notes ? 'text-[#2f7a32] font-medium' : 'text-slate-400'
                      }`}
                    >
                      {item.notes ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Circle className="h-2.5 w-2.5" />
                      )}
                      Notities
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer acties */}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#edf4ee] pt-3">
            <button
              type="button"
              disabled={isBusy}
              onClick={onClose}
              className="rounded-lg border border-[#d8e4d9] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Annuleren
            </button>
            <button
              type="button"
              disabled={isBusy || activeCount === 0}
              onClick={async () => {
                const ok = await onConfirmImport(items, conflictMode);
                if (ok) onClose();
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2f7a32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#256228] disabled:opacity-50 cursor-pointer"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Importeren...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>
                    {activeCount === 0
                      ? 'Niets nieuws te importeren'
                      : `${activeCount} ${activeCount === 1 ? 'situatie' : 'situaties'} verwerken`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
