import { describe, expect, it } from 'vitest';
import { createSampleSituations } from '../../api/sampleData';
import {
  analyzeImportMatches,
  parseSituationsImportJson,
  partitionImportDuplicates,
} from '../jsonImport';

describe('jsonImport utilities', () => {
  it('accepteert een eenvoudige JSON-array en normaliseert lus en hole', () => {
    const raw = JSON.stringify([
      {
        lus: 'Lus A',
        hole: 'Hole 2',
        title: 'Waterhindernis',
        situation: 'Bal in het water rechts.',
        rule_applied: 'Regel 17.1',
        notes: 'Let op dropzone',
        author: 'Regelcommissie',
      },
      {
        lus: 'Par 3',
        hole: 'Algemeen',
        situation: 'Bunkeronderhoud op hele lus.',
      },
      {
        lus: 'Algemeen',
        hole: null,
        situation: 'Gevaarlijke dieren en broedplaatsen op de hele baan.',
      },
    ]);

    const parsed = parseSituationsImportJson(raw);
    expect(parsed).toHaveLength(3);
    expect(parsed[0]).toMatchObject({
      lus: 'A',
      hole: 2,
      title: 'Waterhindernis',
      situation: 'Bal in het water rechts.',
      rule_applied: 'Regel 17.1',
      notes: 'Let op dropzone',
      author: 'Regelcommissie',
      photos: [],
    });
    expect(parsed[1]).toMatchObject({
      lus: 'PAR3',
      hole: null,
      title: '',
      situation: 'Bunkeronderhoud op hele lus.',
      rule_applied: '',
    });
    expect(parsed[2]).toMatchObject({
      lus: 'ALGEMEEN',
      hole: null,
      situation: 'Gevaarlijke dieren en broedplaatsen op de hele baan.',
    });
  });

  it('accepteert het backup-formaat met { situations: [...] }', () => {
    const samples = createSampleSituations();
    const raw = JSON.stringify({
      exportedAt: '2026-06-01T10:00:00.000Z',
      situations: samples,
    });

    const parsed = parseSituationsImportJson(raw);
    expect(parsed).toHaveLength(samples.length);
    expect(parsed[0].lus).toBe('A');
    expect(parsed[0].photos.length).toBeGreaterThan(0);
  });

  it('geeft duidelijke foutmeldingen bij ongeldige input', () => {
    expect(() => parseSituationsImportJson('{ geen json')).toThrow(/Ongeldig JSON-bestand/);
    expect(() => parseSituationsImportJson('[]')).toThrow(/bevat geen regelsituaties/);
    expect(() =>
      parseSituationsImportJson(JSON.stringify([{ lus: 'Z', hole: 1, situation: 'Test' }]))
    ).toThrow(/ongeldige lus/);
    expect(() =>
      parseSituationsImportJson(JSON.stringify([{ lus: 'A', hole: 12, situation: 'Test' }]))
    ).toThrow(/ongeldige hole/);
    expect(() =>
      parseSituationsImportJson(JSON.stringify([{ lus: 'A', hole: 1, situation: '   ' }]))
    ).toThrow(/is verplicht/);
  });

  it('detecteert identieke duplicaten tegenover bestaande situaties', () => {
    const existing = createSampleSituations();
    const incoming = [
      {
        lus: existing[0].lus,
        hole: existing[0].hole,
        title: 'Duplicaat',
        situation: existing[0].situation,
        rule_applied: '',
        notes: '',
        author: '',
        photos: [],
      },
      {
        lus: 'B' as const,
        hole: 1,
        title: 'Nieuw',
        situation: 'GUR voor de green.',
        rule_applied: 'Regel 16.1',
        notes: '',
        author: '',
        photos: [],
      },
    ];

    const res = partitionImportDuplicates(incoming, existing);
    expect(res.duplicateCount).toBe(1);
    expect(res.unique).toHaveLength(1);
    expect(res.unique[0].title).toBe('Nieuw');
  });

  it('herkent bestaande situaties met dezelfde lus, hole en titel voor update-on-import', () => {
    const existing = createSampleSituations();
    const incoming = [
      {
        lus: existing[0].lus,
        hole: existing[0].hole,
        title: existing[0].title,
        situation: 'Uitgebreide nieuwe omschrijving.',
        rule_applied: 'Nieuwe regel.',
        notes: '',
        author: '',
        photos: [],
      },
      {
        lus: 'C' as const,
        hole: 5,
        title: 'Elektriciteitshuisje C5',
        situation: 'Huisje binnen rode hindernis.',
        rule_applied: 'Geen vrije drop.',
        notes: '',
        author: '',
        photos: [],
      },
    ];

    const summary = analyzeImportMatches(incoming, existing);
    expect(summary.matchCount).toBe(1);
    expect(summary.newCount).toBe(1);
    expect(summary.matchedFlags).toEqual([true, false]);
  });
});
