import { Flag, PlusCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { RuleSituation } from '../types';
import {
  filterSituations,
  groupSituations,
  type HoleFilter,
  type LusFilter,
  type PhotoPresenceFilter,
  type RulePresenceFilter,
} from '../utils/filtering';
import { SituationCard } from './SituationCard';
import { SituationFilterBar } from './SituationFilterBar';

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
  const [ruleFilter, setRuleFilter] = useState<RulePresenceFilter>('ALL');
  const [photoFilter, setPhotoFilter] = useState<PhotoPresenceFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(
    () =>
      filterSituations(
        situations,
        lusFilter,
        holeFilter,
        searchQuery,
        ruleFilter,
        photoFilter
      ),
    [situations, lusFilter, holeFilter, searchQuery, ruleFilter, photoFilter]
  );

  const groups = useMemo(() => groupSituations(filtered), [filtered]);

  const hasActiveFilters =
    lusFilter !== 'ALL' ||
    holeFilter !== 'ALL' ||
    ruleFilter !== 'ALL' ||
    photoFilter !== 'ALL' ||
    searchQuery.trim().length > 0;

  return (
    <div className="space-y-5">
      <SituationFilterBar
        situations={situations}
        lusFilter={lusFilter}
        holeFilter={holeFilter}
        ruleFilter={ruleFilter}
        photoFilter={photoFilter}
        searchQuery={searchQuery}
        onChangeLus={setLusFilter}
        onChangeHole={setHoleFilter}
        onChangeRuleFilter={setRuleFilter}
        onChangePhotoFilter={setPhotoFilter}
        onChangeSearch={setSearchQuery}
        onResetFilters={() => {
          setLusFilter('ALL');
          setHoleFilter('ALL');
          setRuleFilter('ALL');
          setPhotoFilter('ALL');
          setSearchQuery('');
        }}
      />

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
