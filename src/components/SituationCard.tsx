import {
  BookOpenCheck,
  Calendar,
  Check,
  ChevronRight,
  Circle,
  FileText,
  Image as ImageIcon,
  Pencil,
  StickyNote,
  Trash2,
  UserRound,
} from 'lucide-react';
import type { RuleSituation, SituationPhoto } from '../types';
import { formatDutchDate } from '../utils/dates';
import { formatLusHoleBadge } from '../utils/filtering';
import { PhotoThumbnail } from './PhotoThumbnail';

interface SituationCardProps {
  situation: RuleSituation;
  compact?: boolean;
  onOpenDetail?: (situation: RuleSituation) => void;
  onOpenPhotos?: (photos: SituationPhoto[], index: number) => void;
  onEdit?: (situation: RuleSituation) => void;
  onDelete?: (situation: RuleSituation) => void;
}

function StatusCheckBadge({
  label,
  filled,
  count,
}: {
  label: string;
  filled: boolean;
  count?: number;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        filled
          ? 'border-[#bdd9bf] bg-[#edf4ee] text-[#1f4d2b]'
          : 'border-slate-200 bg-slate-50 text-slate-400'
      }`}
    >
      {filled ? (
        <Check className="h-3.5 w-3.5 stroke-[2.5] text-[#2f7a32]" />
      ) : (
        <Circle className="h-3 w-3 text-slate-300" />
      )}
      <span>
        {label}
        {filled && typeof count === 'number' && count > 0 ? ` (${count})` : ''}
      </span>
    </span>
  );
}

export function SituationCard({
  situation,
  compact = false,
  onOpenDetail,
  onOpenPhotos,
  onEdit,
  onDelete,
}: SituationCardProps) {
  const dateLabel = formatDutchDate(situation.created_at);
  const hasRule = Boolean(situation.rule_applied.trim());
  const hasNotes = Boolean(situation.notes.trim());
  const hasPhotos = situation.photos.length > 0;

  const displayTitle =
    situation.title ||
    (situation.situation.length > 90
      ? `${situation.situation.slice(0, 90).trim()}…`
      : situation.situation);

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => onOpenDetail?.(situation)}
        className="group w-full rounded-xl border border-[#d8e4d9] bg-white p-4 text-left shadow-2xs transition-all hover:border-[#2f7a32] hover:bg-[#fafcfa] hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-[#2f7a32] cursor-pointer"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#1f4d2b] px-2.5 py-0.5 text-xs font-semibold text-white">
                {formatLusHoleBadge(situation.lus, situation.hole)}
              </span>
            </div>

            <h3 className="text-sm sm:text-base font-bold text-[#1e2a1f] leading-snug group-hover:text-[#1f4d2b]">
              {displayTitle}
            </h3>

            {/* Status checkmarks: Regel, Notities, Foto's */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <StatusCheckBadge label="Regel" filled={hasRule} />
              <StatusCheckBadge label="Notities" filled={hasNotes} />
              <StatusCheckBadge
                label="Foto’s"
                filled={hasPhotos}
                count={situation.photos.length}
              />
            </div>

            {/* Wie + Datum */}
            {(situation.author || dateLabel) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-500">
                {situation.author && (
                  <span className="inline-flex items-center gap-1">
                    <UserRound className="h-3.5 w-3.5" />
                    {situation.author}
                  </span>
                )}
                {dateLabel && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {dateLabel}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center self-center text-slate-400 group-hover:text-[#2f7a32] transition-colors">
            <span className="hidden sm:inline text-xs font-medium mr-1">Openen</span>
            <ChevronRight className="h-5 w-5" />
          </div>
        </div>
      </button>
    );
  }

  return (
    <article className="rounded-xl border border-[#d8e4d9] bg-white p-4 sm:p-5 shadow-2xs space-y-3.5">
      {/* Header met Lus/Hole badge, titel en evt. beheerknoppen */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#1f4d2b] px-2.5 py-0.5 text-xs font-semibold text-white">
              {formatLusHoleBadge(situation.lus, situation.hole)}
            </span>
            {hasPhotos && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#edf4ee] px-2 py-0.5 text-[11px] font-medium text-[#1f4d2b]">
                <ImageIcon className="h-3 w-3" />
                {situation.photos.length} {situation.photos.length === 1 ? 'foto' : 'foto’s'}
              </span>
            )}
          </div>
          {situation.title && (
            <h3 className="text-base font-bold text-[#1e2a1f] leading-snug">{situation.title}</h3>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(onEdit || onDelete) && (
            <div className="flex items-center gap-1.5">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(situation)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#d8e4d9] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1f4d2b] hover:bg-[#edf4ee] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Bewerken
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(situation)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Verwijderen
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* De situatie */}
      <div className="space-y-1">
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
        <div className="rounded-lg border border-[#c7dec9] bg-[#edf4ee]/80 p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1f4d2b]">
            <BookOpenCheck className="h-4 w-4 text-[#2f7a32]" />
            <span>Toe te passen regel</span>
          </div>
          <p className="text-sm font-medium text-[#16381f] whitespace-pre-line leading-relaxed">
            {situation.rule_applied}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-[#d8e4d9] bg-[#f8faf8] px-3.5 py-2.5 text-xs text-slate-500">
          Toe te passen regel nog niet ingevuld.
        </div>
      )}

      {/* Notities */}
      {hasNotes && (
        <div className="rounded-lg border border-amber-200/80 bg-amber-50/60 px-3.5 py-2.5 space-y-1">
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
      {hasPhotos && onOpenPhotos && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-1">
          {situation.photos.map((photo, idx) => (
            <PhotoThumbnail
              key={photo.id}
              photo={photo}
              onClick={() => onOpenPhotos(situation.photos, idx)}
            />
          ))}
        </div>
      )}

      {/* Metadata footer */}
      {(situation.author || dateLabel) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#edf4ee] pt-2.5 text-xs text-slate-500">
          {situation.author && (
            <span className="inline-flex items-center gap-1">
              <UserRound className="h-3.5 w-3.5" />
              {situation.author}
            </span>
          )}
          {dateLabel && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {dateLabel}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
