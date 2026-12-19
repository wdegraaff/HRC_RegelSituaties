import { LUSSEN, type LusId, type RuleSituation } from '../types';

export type LusFilter = 'ALL' | LusId;
export type HoleFilter = 'ALL' | 'GENERAL' | number;
export type RulePresenceFilter = 'ALL' | 'FILLED' | 'MISSING';
export type PhotoPresenceFilter = 'ALL' | 'WITH_PHOTOS' | 'MISSING';

const LUS_ORDER: Record<LusId, number> = {
  A: 0,
  B: 1,
  C: 2,
  PAR3: 3,
  ALGEMEEN: 4,
};

export function getLusLabel(lus: LusId): string {
  return LUSSEN.find((l) => l.id === lus)?.label ?? lus;
}

export function formatHoleLabel(hole: number | null, lus?: LusId): string {
  if (lus === 'ALGEMEEN') return 'Hele baan';
  return hole === null ? 'Algemeen (hele lus)' : `Hole ${hole}`;
}

export function formatLusHoleBadge(lus: LusId, hole: number | null): string {
  if (lus === 'ALGEMEEN') return 'Algemeen · Hele baan';
  const lusLabel = getLusLabel(lus);
  return hole === null ? `${lusLabel} · Algemeen` : `${lusLabel} · Hole ${hole}`;
}

export function filterSituations(
  situations: RuleSituation[],
  lusFilter: LusFilter,
  holeFilter: HoleFilter,
  searchQuery: string,
  ruleFilter: RulePresenceFilter = 'ALL',
  photoFilter: PhotoPresenceFilter = 'ALL'
): RuleSituation[] {
  const q = searchQuery.trim().toLowerCase();

  return situations.filter((s) => {
    if (lusFilter !== 'ALL' && s.lus !== lusFilter) return false;
    if (holeFilter === 'GENERAL' && s.hole !== null) return false;
    if (typeof holeFilter === 'number' && s.hole !== holeFilter) return false;

    const hasRule = Boolean(s.rule_applied.trim());
    if (ruleFilter === 'FILLED' && !hasRule) return false;
    if (ruleFilter === 'MISSING' && hasRule) return false;

    const hasPhotos = s.photos.length > 0;
    if (photoFilter === 'WITH_PHOTOS' && !hasPhotos) return false;
    if (photoFilter === 'MISSING' && hasPhotos) return false;

    if (q) {
      const haystack = [
        getLusLabel(s.lus),
        formatHoleLabel(s.hole, s.lus),
        s.title,
        s.situation,
        s.rule_applied,
        s.notes,
        s.author,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function sortSituations(situations: RuleSituation[]): RuleSituation[] {
  return [...situations].sort((a, b) => {
    const lusDiff = LUS_ORDER[a.lus] - LUS_ORDER[b.lus];
    if (lusDiff !== 0) return lusDiff;

    const holeA = a.hole ?? 0;
    const holeB = b.hole ?? 0;
    if (holeA !== holeB) return holeA - holeB;

    return b.created_at.localeCompare(a.created_at);
  });
}

export interface SituationGroup {
  key: string;
  lus: LusId;
  lusLabel: string;
  hole: number | null;
  holeLabel: string;
  items: RuleSituation[];
}

export function groupSituations(situations: RuleSituation[]): SituationGroup[] {
  const sorted = sortSituations(situations);
  const groups: SituationGroup[] = [];
  const map = new Map<string, SituationGroup>();

  for (const item of sorted) {
    const key = `${item.lus}-${item.hole === null ? 'GEN' : item.hole}`;
    let group = map.get(key);
    if (!group) {
      group = {
        key,
        lus: item.lus,
        lusLabel: getLusLabel(item.lus),
        hole: item.hole,
        holeLabel: formatHoleLabel(item.hole, item.lus),
        items: [],
      };
      map.set(key, group);
      groups.push(group);
    }
    group.items.push(item);
  }

  return groups;
}

export function countByLus(situations: RuleSituation[]): Record<LusId, number> {
  const counts: Record<LusId, number> = { A: 0, B: 0, C: 0, PAR3: 0, ALGEMEEN: 0 };
  for (const s of situations) {
    counts[s.lus] += 1;
  }
  return counts;
}

export function countByHole(
  situations: RuleSituation[],
  lusFilter: LusFilter
): { general: number; holes: Record<number, number>; total: number } {
  const holes: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
  };
  let general = 0;
  let total = 0;

  for (const s of situations) {
    if (lusFilter !== 'ALL' && s.lus !== lusFilter) continue;
    total += 1;
    if (s.hole === null) {
      general += 1;
    } else if (holes[s.hole] !== undefined) {
      holes[s.hole] += 1;
    }
  }

  return { general, holes, total };
}

export function countStatusFilters(
  situations: RuleSituation[],
  lusFilter: LusFilter,
  holeFilter: HoleFilter
): {
  ruleFilled: number;
  ruleMissing: number;
  withPhotos: number;
  photoMissing: number;
} {
  let ruleFilled = 0;
  let ruleMissing = 0;
  let withPhotos = 0;
  let photoMissing = 0;

  for (const s of situations) {
    if (lusFilter !== 'ALL' && s.lus !== lusFilter) continue;
    if (holeFilter === 'GENERAL' && s.hole !== null) continue;
    if (typeof holeFilter === 'number' && s.hole !== holeFilter) continue;

    if (s.rule_applied.trim()) {
      ruleFilled += 1;
    } else {
      ruleMissing += 1;
    }

    if (s.photos.length > 0) {
      withPhotos += 1;
    } else {
      photoMissing += 1;
    }
  }

  return { ruleFilled, ruleMissing, withPhotos, photoMissing };
}
