import { BookOpenCheck, Camera, Search, X } from 'lucide-react';
import { useMemo } from 'react';
import { HOLES, LUSSEN, type RuleSituation } from '../types';
import {
  countByHole,
  countByLus,
  countStatusFilters,
  type HoleFilter,
  type LusFilter,
  type PhotoPresenceFilter,
  type RulePresenceFilter,
} from '../utils/filtering';

interface SituationFilterBarProps {
  situations: RuleSituation[];
  lusFilter: LusFilter;
  holeFilter: HoleFilter;
  ruleFilter: RulePresenceFilter;
  photoFilter: PhotoPresenceFilter;
  searchQuery: string;
  searchPlaceholder?: string;
  onChangeLus: (next: LusFilter) => void;
  onChangeHole: (next: HoleFilter) => void;
  onChangeRuleFilter: (next: RulePresenceFilter) => void;
  onChangePhotoFilter: (next: PhotoPresenceFilter) => void;
  onChangeSearch: (next: string) => void;
  onResetFilters: () => void;
}

export function SituationFilterBar({
  situations,
  lusFilter,
  holeFilter,
  ruleFilter,
  photoFilter,
  searchQuery,
  searchPlaceholder = "Zoek op regelnummer, trefwoord, situatie of notitie (bijv. '16.1', 'bunker', 'out of bounds')...",
  onChangeLus,
  onChangeHole,
  onChangeRuleFilter,
  onChangePhotoFilter,
  onChangeSearch,
  onResetFilters,
}: SituationFilterBarProps) {
  const lusCounts = useMemo(() => countByLus(situations), [situations]);
  const holeCounts = useMemo(
    () => countByHole(situations, lusFilter),
    [situations, lusFilter]
  );
  const statusCounts = useMemo(
    () => countStatusFilters(situations, lusFilter, holeFilter),
    [situations, lusFilter, holeFilter]
  );

  const hasActiveFilters =
    lusFilter !== 'ALL' ||
    holeFilter !== 'ALL' ||
    ruleFilter !== 'ALL' ||
    photoFilter !== 'ALL' ||
    searchQuery.trim().length > 0;

  return (
    <section className="rounded-xl border border-[#d8e4d9] bg-white p-4 shadow-2xs space-y-4">
      {/* Lus filter pills */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Filter op lus
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2f7a32] hover:underline cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Filters wissen
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              onChangeLus('ALL');
              onChangeHole('ALL');
            }}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              lusFilter === 'ALL'
                ? 'border-[#2f7a32] bg-[#2f7a32] text-white'
                : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:bg-[#edf4ee]'
            }`}
          >
            <span>Alle lussen</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                lusFilter === 'ALL'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#edf4ee] text-[#1f4d2b]'
              }`}
            >
              {situations.length}
            </span>
          </button>

          {LUSSEN.map((lus) => {
            const active = lusFilter === lus.id;
            return (
              <button
                key={lus.id}
                type="button"
                onClick={() => {
                  onChangeLus(lus.id);
                  onChangeHole('ALL');
                }}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[#2f7a32] bg-[#2f7a32] text-white'
                    : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:bg-[#edf4ee]'
                }`}
              >
                <span>{lus.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-[#edf4ee] text-[#1f4d2b]'
                  }`}
                >
                  {lusCounts[lus.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hole filter strip (alleen tonen wanneer relevant, niet bij Algemeen hele baan) */}
      {lusFilter !== 'ALGEMEEN' && (
        <div className="space-y-2 border-t border-[#edf4ee] pt-3">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Filter op hole{' '}
            {lusFilter !== 'ALL' ? `(${LUSSEN.find((l) => l.id === lusFilter)?.label})` : ''}
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <button
              type="button"
              onClick={() => onChangeHole('ALL')}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                holeFilter === 'ALL'
                  ? 'border-[#1f4d2b] bg-[#1f4d2b] text-white'
                  : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:bg-[#edf4ee]'
              }`}
            >
              Alle
              <span className="opacity-80">({holeCounts.total})</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeHole('GENERAL')}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                holeFilter === 'GENERAL'
                  ? 'border-[#1f4d2b] bg-[#1f4d2b] text-white'
                  : holeCounts.general > 0
                    ? 'border-[#d8e4d9] bg-[#f7faf7] text-[#1f4d2b] hover:bg-[#edf4ee]'
                    : 'border-[#e6eee7] bg-white text-slate-400 hover:bg-[#f5f7f5]'
              }`}
            >
              Algemeen
              <span>({holeCounts.general})</span>
            </button>

            {HOLES.map((holeNum) => {
              const count = holeCounts.holes[holeNum] ?? 0;
              const active = holeFilter === holeNum;
              return (
                <button
                  key={holeNum}
                  type="button"
                  onClick={() => onChangeHole(holeNum)}
                  className={`shrink-0 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1f4d2b] bg-[#1f4d2b] text-white'
                      : count > 0
                        ? 'border-[#c5dcc7] bg-[#edf4ee]/70 text-[#1f4d2b] hover:bg-[#edf4ee]'
                        : 'border-[#e6eee7] bg-white text-slate-400 hover:bg-[#f5f7f5]'
                  }`}
                >
                  <span>Hole {holeNum}</span>
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        active ? 'bg-white/25 text-white' : 'bg-[#2f7a32] text-white'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Statusfilters: regel uitleg & foto's */}
      <div className="space-y-2 border-t border-[#edf4ee] pt-3">
        <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Filter op status (regel &amp; foto’s)
        </span>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {/* Regel filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 mr-0.5">
              <BookOpenCheck className="h-3.5 w-3.5 text-[#2f7a32]" />
              Regel:
            </span>
            <button
              type="button"
              onClick={() => onChangeRuleFilter('ALL')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                ruleFilter === 'ALL'
                  ? 'border-[#1f4d2b] bg-[#1f4d2b] text-white'
                  : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:bg-[#edf4ee]'
              }`}
            >
              Alle
            </button>
            <button
              type="button"
              onClick={() =>
                onChangeRuleFilter(ruleFilter === 'FILLED' ? 'ALL' : 'FILLED')
              }
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                ruleFilter === 'FILLED'
                  ? 'border-[#2f7a32] bg-[#2f7a32] text-white'
                  : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:bg-[#edf4ee]'
              }`}
            >
              Ingevuld ({statusCounts.ruleFilled})
            </button>
            <button
              type="button"
              onClick={() =>
                onChangeRuleFilter(ruleFilter === 'MISSING' ? 'ALL' : 'MISSING')
              }
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                ruleFilter === 'MISSING'
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : statusCounts.ruleMissing > 0
                    ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                    : 'border-[#e6eee7] bg-white text-slate-400 hover:bg-[#f5f7f5]'
              }`}
            >
              Missende regel ({statusCounts.ruleMissing})
            </button>
          </div>

          {/* Foto's filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 mr-0.5">
              <Camera className="h-3.5 w-3.5 text-[#2f7a32]" />
              Foto’s:
            </span>
            <button
              type="button"
              onClick={() => onChangePhotoFilter('ALL')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                photoFilter === 'ALL'
                  ? 'border-[#1f4d2b] bg-[#1f4d2b] text-white'
                  : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:bg-[#edf4ee]'
              }`}
            >
              Alle
            </button>
            <button
              type="button"
              onClick={() =>
                onChangePhotoFilter(
                  photoFilter === 'WITH_PHOTOS' ? 'ALL' : 'WITH_PHOTOS'
                )
              }
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                photoFilter === 'WITH_PHOTOS'
                  ? 'border-[#2f7a32] bg-[#2f7a32] text-white'
                  : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:bg-[#edf4ee]'
              }`}
            >
              Met foto’s ({statusCounts.withPhotos})
            </button>
            <button
              type="button"
              onClick={() =>
                onChangePhotoFilter(photoFilter === 'MISSING' ? 'ALL' : 'MISSING')
              }
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                photoFilter === 'MISSING'
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : statusCounts.photoMissing > 0
                    ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                    : 'border-[#e6eee7] bg-white text-slate-400 hover:bg-[#f5f7f5]'
              }`}
            >
              Missende foto ({statusCounts.photoMissing})
            </button>
          </div>
        </div>
      </div>

      {/* Zoekbalk */}
      <div className="relative border-t border-[#edf4ee] pt-3">
        <Search className="pointer-events-none absolute left-3 top-[1.5rem] h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onChangeSearch(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-lg border border-[#d8e4d9] bg-[#f8faf8] py-2 pl-9 pr-3 text-base sm:text-sm text-[#1e2a1f] placeholder:text-slate-400 focus:border-[#2f7a32] focus:bg-white focus:outline-none"
        />
      </div>
    </section>
  );
}
