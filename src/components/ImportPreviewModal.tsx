import { Check, Circle, FileJson, Loader2, Upload, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { LUSSEN, type CreateSituationInput, type RuleSituation } from '../types';
import { formatLusHoleBadge } from '../utils/filtering';
import {
  buildSituationDuplicateKey,
  partitionImportDuplicates,
} from '../utils/jsonImport';

interface ImportPreviewModalProps {
  fileName: string;
  items: CreateSituationInput[];
  existingSituations: RuleSituation[];
  isBusy: boolean;
  onClose: () => void;
  onConfirmImport: (items: CreateSituationInput[], skipDuplicates: boolean) => Promise<boolean>;
}

export function ImportPreviewModal({
  fileName,
  items,
  existingSituations,
  isBusy,
  onClose,
  onConfirmImport,
}: ImportPreviewModalProps) {
  const [skipDuplicates, setSkipDuplicates] = useState(true);

  const existingKeys = useMemo(
    () => new Set(existingSituations.map((s) => buildSituationDuplicateKey(s))),
    [existingSituations]
  );

  const { unique, duplicateCount } = useMemo(
    () => partitionImportDuplicates(items, existingSituations),
    [items, existingSituations]
  );

  const lusBreakdown = useMemo(() => {
    const counts = { A: 0, B: 0, C: 0, PAR3: 0, ALGEMEEN: 0 };
    for (const item of items) {
      counts[item.lus] += 1;
    }
    return counts;
  }, [items]);

  const toImportCount = skipDuplicates ? unique.length : items.length;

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
          <div className="rounded-xl border border-[#d8e4d9] bg-[#f7faf7] p-4 space-y-2.5">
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

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={skipDuplicates}
                disabled={isBusy}
                onChange={(e) => setSkipDuplicates(e.target.checked)}
                className="h-4 w-4 rounded border-[#d8e4d9] accent-[#2f7a32]"
              />
              <span>Identieke bestaande situaties overslaan</span>
            </label>

            {duplicateCount > 0 && (
              <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {skipDuplicates
                  ? `${duplicateCount} identieke ${duplicateCount === 1 ? 'situatie staat' : 'situaties staan'} al in de database en ${duplicateCount === 1 ? 'wordt' : 'worden'} overgeslagen. Er worden ${unique.length} nieuwe geïmporteerd.`
                  : `Let op: ${duplicateCount} ${duplicateCount === 1 ? 'situatie komt' : 'situaties komen'} overeen met bestaande items en worden dubbel toegevoegd.`}
              </p>
            )}
          </div>

          {/* Preview lijst */}
          <div className="max-h-72 overflow-y-auto divide-y divide-[#edf4ee] rounded-xl border border-[#d8e4d9]">
            {items.map((item, idx) => {
              const isDup = existingKeys.has(buildSituationDuplicateKey(item));
              const skipped = skipDuplicates && isDup;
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
                      {skipped && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                          Al aanwezig (overgeslagen)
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
              disabled={isBusy || toImportCount === 0}
              onClick={async () => {
                const ok = await onConfirmImport(items, skipDuplicates);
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
                    {toImportCount === 0
                      ? 'Niets nieuws te importeren'
                      : `${toImportCount} ${toImportCount === 1 ? 'situatie' : 'situaties'} importeren`}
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
