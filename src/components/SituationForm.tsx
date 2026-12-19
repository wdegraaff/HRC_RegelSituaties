import { KeyRound, Loader2, Save } from 'lucide-react';
import { useState } from 'react';
import {
  HOLES,
  LUSSEN,
  type LusId,
  type RuleSituation,
  type SituationPhoto,
} from '../types';
import { PhotoUploader, type PendingPhoto } from './PhotoUploader';

const LS_AUTHOR_KEY = 'princenbosch_rules_author';

export interface SituationFormPayload {
  lus: LusId;
  hole: number | null;
  title: string;
  situation: string;
  rule_applied: string;
  notes: string;
  author: string;
  existingPhotos: SituationPhoto[];
  removedPhotoFileIds: string[];
  pendingPhotos: PendingPhoto[];
  clubCode?: string;
}

interface SituationFormProps {
  initial?: RuleSituation | null;
  defaultLus?: LusId;
  defaultHole?: number | null;
  requiresClubCode?: boolean;
  savedClubCode?: string;
  isSubmitting: boolean;
  submitLabel?: string;
  onCancel?: () => void;
  onSubmit: (payload: SituationFormPayload) => Promise<boolean>;
}

export function SituationForm({
  initial = null,
  defaultLus = 'A',
  defaultHole = null,
  requiresClubCode = false,
  savedClubCode = '',
  isSubmitting,
  submitLabel,
  onCancel,
  onSubmit,
}: SituationFormProps) {
  const [lus, setLus] = useState<LusId>(initial?.lus ?? defaultLus);
  const [hole, setHole] = useState<number | null>(initial ? initial.hole : defaultHole);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [situation, setSituation] = useState(initial?.situation ?? '');
  const [ruleApplied, setRuleApplied] = useState(initial?.rule_applied ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [author, setAuthor] = useState(
    initial?.author ?? localStorage.getItem(LS_AUTHOR_KEY) ?? ''
  );
  const [clubCode, setClubCode] = useState(savedClubCode);

  const [existingPhotos, setExistingPhotos] = useState<SituationPhoto[]>(initial?.photos ?? []);
  const [removedPhotoFileIds, setRemovedPhotoFileIds] = useState<string[]>([]);
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!situation.trim()) {
      setValidationError('Omschrijf eerst de situatie.');
      return;
    }
    if (requiresClubCode && !clubCode.trim()) {
      setValidationError('Vul de gedeelde clubcode in om te kunnen opslaan.');
      return;
    }

    if (author.trim()) {
      localStorage.setItem(LS_AUTHOR_KEY, author.trim());
    }

    const ok = await onSubmit({
      lus,
      hole: lus === 'ALGEMEEN' ? null : hole,
      title: title.trim(),
      situation: situation.trim(),
      rule_applied: ruleApplied.trim(),
      notes: notes.trim(),
      author: author.trim(),
      existingPhotos,
      removedPhotoFileIds,
      pendingPhotos,
      clubCode: clubCode.trim(),
    });

    if (ok && !initial) {
      setTitle('');
      setSituation('');
      setRuleApplied('');
      setNotes('');
      setPendingPhotos([]);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-xl border border-[#d8e4d9] bg-white p-5 sm:p-6 shadow-2xs space-y-5"
    >
      <div className="border-b border-[#edf4ee] pb-3">
        <h2 className="text-lg font-bold text-[#1e2a1f]">
          {initial ? 'Regelsituatie bewerken' : 'Nieuwe regelsituatie toevoegen'}
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Leg een lastige situatie vast per lus of per specifieke hole, inclusief de juiste regel en
          eventuele foto’s.
        </p>
      </div>

      {/* Lus keuze */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-[#1e2a1f]">
          Lus / bereik <span className="text-red-600">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {LUSSEN.map((item) => {
            const active = lus === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setLus(item.id);
                  if (item.id === 'ALGEMEEN') {
                    setHole(null);
                  }
                }}
                className={`rounded-lg border-2 px-3 py-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#2f7a32] bg-[#2f7a32] text-white shadow-xs'
                    : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:border-[#2f7a32]/60 hover:bg-[#f7faf7]'
                }`}
              >
                <div className="text-sm font-bold">{item.label}</div>
                <div className={`text-[11px] ${active ? 'text-white/85' : 'text-slate-500'}`}>
                  {item.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hole keuze (alleen bij specifieke lus) */}
      {lus === 'ALGEMEEN' ? (
        <div className="rounded-lg border border-[#d8e4d9] bg-[#f7faf7] px-3.5 py-2.5 text-xs text-[#1f4d2b]">
          Deze situatie geldt voor de <strong>hele baan</strong> (niet gekoppeld aan een specifieke
          lus of hole).
        </div>
      ) : (
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#1e2a1f]">
            Hole{' '}
            <span className="font-normal text-slate-500">
              (kies een hole of Algemeen voor de hele lus)
            </span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setHole(null)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                hole === null
                  ? 'border-[#1f4d2b] bg-[#1f4d2b] text-white'
                  : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:bg-[#edf4ee]'
              }`}
            >
              Algemeen (hele lus)
            </button>
            {HOLES.map((num) => (
              <button
                key={num}
                type="button"
                disabled={isSubmitting}
                onClick={() => setHole(num)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  hole === num
                    ? 'border-[#1f4d2b] bg-[#1f4d2b] text-white'
                    : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:bg-[#edf4ee]'
                }`}
              >
                Hole {num}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Korte titel */}
      <div className="space-y-1.5">
        <label htmlFor="sit-title" className="block text-sm font-semibold text-[#1e2a1f]">
          Korte titel <span className="font-normal text-slate-500">(optioneel)</span>
        </label>
        <input
          id="sit-title"
          type="text"
          disabled={isSubmitting}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Bijv. Schelpenpad rechts naast de green"
          className="w-full rounded-lg border border-[#d8e4d9] px-3 py-2 text-base sm:text-sm focus:border-[#2f7a32] focus:outline-none"
        />
      </div>

      {/* De situatie */}
      <div className="space-y-1.5">
        <label htmlFor="sit-desc" className="block text-sm font-semibold text-[#1e2a1f]">
          De situatie <span className="text-red-600">*</span>
        </label>
        <textarea
          id="sit-desc"
          rows={4}
          required
          disabled={isSubmitting}
          value={situation}
          onChange={(e) => setSituation(e.target.value)}
          placeholder="Beschrijf duidelijk wat de situatie op deze hole of lus is..."
          className="w-full rounded-lg border border-[#d8e4d9] px-3 py-2 text-base sm:text-sm focus:border-[#2f7a32] focus:outline-none"
        />
      </div>

      {/* Toe te passen regel */}
      <div className="space-y-1.5">
        <label htmlFor="sit-rule" className="block text-sm font-semibold text-[#1e2a1f]">
          Toe te passen regel
        </label>
        <textarea
          id="sit-rule"
          rows={4}
          disabled={isSubmitting}
          value={ruleApplied}
          onChange={(e) => setRuleApplied(e.target.value)}
          placeholder="Bijv. Regel 16.1 (Vast obstakel): gratis ontwijken binnen 1 stoklengte, niet dichter bij de hole..."
          className="w-full rounded-lg border border-[#c7dec9] bg-[#f7fbf7] px-3 py-2 text-base sm:text-sm focus:border-[#2f7a32] focus:bg-white focus:outline-none"
        />
      </div>

      {/* Notities */}
      <div className="space-y-1.5">
        <label htmlFor="sit-notes" className="block text-sm font-semibold text-[#1e2a1f]">
          Notities / aandachtspunten <span className="font-normal text-slate-500">(optioneel)</span>
        </label>
        <textarea
          id="sit-notes"
          rows={3}
          disabled={isSubmitting}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Extra uitleg, veelgemaakte fouten of opmerkingen voor referees..."
          className="w-full rounded-lg border border-[#d8e4d9] px-3 py-2 text-base sm:text-sm focus:border-[#2f7a32] focus:outline-none"
        />
      </div>

      {/* Foto uploader */}
      <PhotoUploader
        existingPhotos={existingPhotos}
        onRemoveExisting={
          initial
            ? (photo) => {
                setExistingPhotos((prev) => prev.filter((p) => p.id !== photo.id));
                if (photo.fileId) {
                  setRemovedPhotoFileIds((prev) => [...prev, photo.fileId]);
                }
              }
            : undefined
        }
        pendingPhotos={pendingPhotos}
        onChangePending={setPendingPhotos}
        disabled={isSubmitting}
      />

      {/* Auteur + eventueel Clubcode */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div className="space-y-1.5">
          <label htmlFor="sit-author" className="block text-sm font-semibold text-[#1e2a1f]">
            Jouw naam <span className="font-normal text-slate-500">(optioneel)</span>
          </label>
          <input
            id="sit-author"
            type="text"
            disabled={isSubmitting}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Bijv. Jan de Vries of Regelcommissie"
            className="w-full rounded-lg border border-[#d8e4d9] px-3 py-2 text-base sm:text-sm focus:border-[#2f7a32] focus:outline-none"
          />
        </div>

        {requiresClubCode && (
          <div className="space-y-1.5">
            <label
              htmlFor="sit-clubcode"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#1e2a1f]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#2f7a32]" />
              <span>
                Clubcode <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="sit-clubcode"
              type="password"
              required
              disabled={isSubmitting}
              value={clubCode}
              onChange={(e) => setClubCode(e.target.value)}
              placeholder="Gedeelde clubcode"
              className="w-full rounded-lg border border-[#d8e4d9] px-3 py-2 text-base sm:text-sm focus:border-[#2f7a32] focus:outline-none"
            />
          </div>
        )}
      </div>

      {validationError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
          {validationError}
        </div>
      )}

      {/* Actieknoppen */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#edf4ee] pt-4">
        {onCancel && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="rounded-lg border border-[#d8e4d9] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            Annuleren
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2f7a32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#256228] disabled:opacity-60 cursor-pointer shadow-xs"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Bezig met opslaan...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>{submitLabel || (initial ? 'Wijzigingen opslaan' : 'Situatie opslaan')}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
