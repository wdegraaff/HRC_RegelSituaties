import {
  BookOpenCheck,
  Calendar,
  FileText,
  Pencil,
  StickyNote,
  UserRound,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { RuleSituation, SituationPhoto } from '../types';
import { formatDutchDate } from '../utils/dates';
import { formatLusHoleBadge } from '../utils/filtering';
import { PhotoThumbnail } from './PhotoThumbnail';
import { SituationForm, type SituationFormPayload } from './SituationForm';

interface SituationDetailModalProps {
  situation: RuleSituation;
  requiresClubCode: boolean;
  savedClubCode: string;
  isSubmitting: boolean;
  onClose: () => void;
  onOpenPhotos: (photos: SituationPhoto[], index: number) => void;
  onSaveEdit: (id: string, payload: SituationFormPayload) => Promise<boolean>;
}

export function SituationDetailModal({
  situation,
  requiresClubCode,
  savedClubCode,
  isSubmitting,
  onClose,
  onOpenPhotos,
  onSaveEdit,
}: SituationDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, isSubmitting]);

  const createdLabel = formatDutchDate(situation.created_at);
  const updatedLabel =
    situation.updated_at && situation.updated_at !== situation.created_at
      ? formatDutchDate(situation.updated_at)
      : null;

  const hasRule = Boolean(situation.rule_applied.trim());
  const hasNotes = Boolean(situation.notes.trim());

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/55 backdrop-blur-[1px] p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={situation.title || 'Regelsituatie bekijken'}
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="my-4 w-full max-w-3xl rounded-2xl border border-[#d8e4d9] bg-[#f5f7f5] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-[#1f4d2b] px-5 py-3.5 text-white shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex shrink-0 items-center rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold text-white">
              {formatLusHoleBadge(situation.lus, situation.hole)}
            </span>
            <h2 className="truncate text-sm sm:text-base font-bold">
              {isEditing ? 'Regelsituatie bewerken' : situation.title || 'Regelsituatie'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#1f4d2b] hover:bg-[#edf4ee] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Bewerken
              </button>
            )}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              aria-label="Sluiten"
              className="rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/25 disabled:opacity-50 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6">
          {isEditing ? (
            <SituationForm
              initial={situation}
              requiresClubCode={requiresClubCode}
              savedClubCode={savedClubCode}
              isSubmitting={isSubmitting}
              submitLabel="Wijzigingen opslaan"
              onCancel={() => setIsEditing(false)}
              onSubmit={async (payload) => {
                const ok = await onSaveEdit(situation.id, payload);
                if (ok) {
                  setIsEditing(false);
                }
                return ok;
              }}
            />
          ) : (
            <div className="rounded-xl border border-[#d8e4d9] bg-white p-5 space-y-5">
              {situation.title && (
                <h3 className="text-lg font-bold text-[#1e2a1f] leading-snug">
                  {situation.title}
                </h3>
              )}

              {/* De situatie */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <FileText className="h-3.5 w-3.5 text-[#2f7a32]" />
                  <span>De situatie</span>
                </div>
                <p className="text-sm text-[#1e2a1f] whitespace-pre-line leading-relaxed">
                  {situation.situation}
                </p>
              </div>

              {/* Toe te passen regel */}
              {hasRule ? (
                <div className="rounded-lg border border-[#c7dec9] bg-[#edf4ee]/80 p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1f4d2b]">
                    <BookOpenCheck className="h-4 w-4 text-[#2f7a32]" />
                    <span>Toe te passen regel</span>
                  </div>
                  <p className="text-sm font-medium text-[#16381f] whitespace-pre-line leading-relaxed">
                    {situation.rule_applied}
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[#c7dec9] bg-[#f8fbf8] px-4 py-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <BookOpenCheck className="h-4 w-4 text-slate-400" />
                    <span>Toe te passen regel is nog niet ingevuld.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2f7a32] hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    Nu aanvullen
                  </button>
                </div>
              )}

              {/* Notities */}
              {hasNotes && (
                <div className="rounded-lg border border-amber-200/80 bg-amber-50/60 p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-900">
                    <StickyNote className="h-3.5 w-3.5 text-amber-700" />
                    <span>Notities</span>
                  </div>
                  <p className="text-sm text-amber-950 whitespace-pre-line leading-relaxed">
                    {situation.notes}
                  </p>
                </div>
              )}

              {/* Foto's */}
              {situation.photos.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Foto’s ({situation.photos.length})
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {situation.photos.map((photo, idx) => (
                      <PhotoThumbnail
                        key={photo.id}
                        photo={photo}
                        onClick={() => onOpenPhotos(situation.photos, idx)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Metadata + onderbalk */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf4ee] pt-3.5 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  {situation.author && (
                    <span className="inline-flex items-center gap-1">
                      <UserRound className="h-3.5 w-3.5" />
                      {situation.author}
                    </span>
                  )}
                  {createdLabel && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Toegevoegd op {createdLabel}
                    </span>
                  )}
                  {updatedLabel && updatedLabel !== createdLabel && (
                    <span className="text-slate-400">(Bijgewerkt: {updatedLabel})</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e4d9] bg-white px-3 py-1.5 text-xs font-semibold text-[#1f4d2b] hover:bg-[#edf4ee] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Informatie aanvullen / bewerken
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
