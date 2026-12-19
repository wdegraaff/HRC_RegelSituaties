import { describe, expect, it } from 'vitest';
import { createSampleSituations } from '../../api/sampleData';
import {
  countByHole,
  countByLus,
  countStatusFilters,
  filterSituations,
  formatLusHoleBadge,
  groupSituations,
} from '../filtering';

describe('filtering utilities', () => {
  const samples = createSampleSituations();

  it('telt situaties per lus', () => {
    const counts = countByLus(samples);
    expect(counts.A).toBe(2);
    expect(counts.B).toBe(1);
    expect(counts.C).toBe(1);
    expect(counts.PAR3).toBe(1);
  });

  it('telt algemene situaties en per hole voor een specifieke lus', () => {
    const counts = countByHole(samples, 'A');
    expect(counts.total).toBe(2);
    expect(counts.general).toBe(1);
    expect(counts.holes[3]).toBe(1);
    expect(counts.holes[1]).toBe(0);
  });

  it('filtert op lus, hole en zoekterm', () => {
    expect(filterSituations(samples, 'A', 'ALL', '').length).toBe(2);
    expect(filterSituations(samples, 'A', 'GENERAL', '').length).toBe(1);
    expect(filterSituations(samples, 'A', 3, '').length).toBe(1);
    expect(filterSituations(samples, 'ALL', 'ALL', 'bunker').length).toBe(1);
    expect(filterSituations(samples, 'ALL', 'ALL', '16.1').length).toBe(3);
  });

  it('groepeert op volgorde Lus A -> B -> C -> Par 3 met Algemeen eerst', () => {
    const groups = groupSituations(samples);
    expect(groups.map((g) => g.key)).toEqual([
      'A-GEN',
      'A-3',
      'B-6',
      'C-8',
      'PAR3-4',
    ]);
  });

  it('formatteert badges correct', () => {
    expect(formatLusHoleBadge('A', null)).toBe('Lus A · Algemeen');
    expect(formatLusHoleBadge('PAR3', 4)).toBe('Par 3 · Hole 4');
    expect(formatLusHoleBadge('ALGEMEEN', null)).toBe('Algemeen · Hele baan');
  });

  it('filtert en telt op regel-uitleg en foto-aanwezigheid', () => {
    const extra = [
      ...samples,
      {
        ...samples[0],
        id: 'missing-rule-sample',
        rule_applied: '   ',
        photos: [],
      },
    ];
    const counts = countStatusFilters(extra, 'ALL', 'ALL');
    expect(counts).toEqual({
      ruleFilled: 5,
      ruleMissing: 1,
      withPhotos: 4,
      photoMissing: 2,
    });
    expect(filterSituations(extra, 'ALL', 'ALL', '', 'MISSING', 'ALL')).toHaveLength(1);
    expect(filterSituations(extra, 'ALL', 'ALL', '', 'FILLED', 'ALL')).toHaveLength(5);
    expect(filterSituations(extra, 'ALL', 'ALL', '', 'ALL', 'MISSING')).toHaveLength(2);
    expect(filterSituations(extra, 'ALL', 'ALL', '', 'ALL', 'WITH_PHOTOS')).toHaveLength(4);
  });
});
