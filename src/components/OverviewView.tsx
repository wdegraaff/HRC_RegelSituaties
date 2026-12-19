import { Flag, PlusCircle, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HOLES, LUSSEN, type RuleSituation } from '../types';
import {
  countByHole,
  countByLus,
  filterSituations,
  groupSituations,
  type HoleFilter,
  type LusFilter,
} from '../utils/filtering';
import { SituationCard } from './SituationCard';

interface OverviewViewProps {
  situations: RuleSituation[];
  onOpenDetail: (situation: RuleSituation) => void;
  onStartNewForFilter: (lus: LusFilter, hole: HoleFilter) => void;
}

export function OverviewView({
  situations,
  onOpenDetail,
  onStartNewForFilter,
}: OverviewViewProps) {
  const [lusFilter, setLusFilter] = useState<LusFilter>('ALL');
  const [holeFilter, setHoleFilter] = useState<HoleFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const lusCounts = useMemo(() => countByLus(situations), [situations]);
  const holeCounts = useMemo(
    () => countByHole(situations, lusFilter),
    [situations, lusFilter]
  );

  const filtered = useMemo(
    () => filterSituations(situations, lusFilter, holeFilter, searchQuery),
    [situations, lusFilter, holeFilter, searchQuery]
  );

  const groups = useMemo(() => groupSituations(filtered), [filtered]);

  const hasActiveFilters =
    lusFilter !== 'ALL' || holeFilter !== 'ALL' || searchQuery.trim().length > 0;

  return (
    <div className="space-y-5">
      {/* Filterpaneel */}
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
                onClick={() => {
                  setLusFilter('ALL');
                  setHoleFilter('ALL');
                  setSearchQuery('');
                }}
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
                setLusFilter('ALL');
                setHoleFilter('ALL');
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
                    setLusFilter(lus.id);
                    setHoleFilter('ALL');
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

        {/* Hole filter strip */}
        <div className="space-y-2 border-t border-[#edf4ee] pt-3">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Filter op hole {lusFilter !== 'ALL' ? `(${LUSSEN.find((l) => l.id === lusFilter)?.label})` : ''}
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <button
              type="button"
              onClick={() => setHoleFilter('ALL')}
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
              onClick={() => setHoleFilter('GENERAL')}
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
                  onClick={() => setHoleFilter(holeNum)}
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

        {/* Zoekbalk */}
        <div className="relative border-t border-[#edf4ee] pt-3">
          <Search className="pointer-events-none absolute left-3 top-[1.5rem] h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Zoek op regelnummer, trefwoord, situatie of notitie (bijv. '16.1', 'bunker', 'out of bounds')..."
            className="w-full rounded-lg border border-[#d8e4d9] bg-[#f8faf8] py-2 pl-9 pr-3 text-base sm:text-sm text-[#1e2a1f] placeholder:text-slate-400 focus:border-[#2f7a32] focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* Resultaten */}
      {groups.length === 0 ? (
        <div className="rounded-xl border border-[#d8e4d9] bg-white p-8 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#edf4ee] text-[#2f7a32]">
            <Flag className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#1e2a1f]">Geen regelsituaties gevonden</h3>
            <p className="text-sm text-slate-600">
              {hasActiveFilters
                ? 'Er zijn nog geen situaties voor deze selectie of zoekopdracht.'
                : 'Er zijn nog geen regelsituaties toegevoegd.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartNewForFilter(lusFilter, holeFilter)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2f7a32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#256228] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            Situatie toevoegen
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-600 px-1">
            <span>
              <strong>{filtered.length}</strong>{' '}
              {filtered.length === 1 ? 'regelsituatie' : 'regelsituaties'} getoond
            </span>
          </div>

          {groups.map((group) => (
            <section key={group.key} className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#d8e4d9] pb-1.5">
                <h2 className="text-sm font-bold text-[#1f4d2b] flex items-center gap-2">
                  <span>{group.lusLabel}</span>
                  <span className="text-slate-400">·</span>
                  <span>{group.holeLabel}</span>
                </h2>
                <span className="rounded-full bg-[#edf4ee] px-2.5 py-0.5 text-xs font-semibold text-[#1f4d2b]">
                  {group.items.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {group.items.map((item) => (
                  <SituationCard
                    key={item.id}
                    situation={item}
                    compact
                    onOpenDetail={onOpenDetail}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
