import type {
  CreateSituationInput,
  LusId,
  RuleSituation,
  SituationPhoto,
} from '../types';

function parseLusStrict(value: unknown, itemIndex: number): LusId {
  const s = String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/[\s_-]+/g, '');
  if (s === 'A' || s === 'LUSA') return 'A';
  if (s === 'B' || s === 'LUSB') return 'B';
  if (s === 'C' || s === 'LUSC') return 'C';
  if (s === 'PAR3' || s === 'P3') return 'PAR3';
  if (s === 'ALGEMEEN' || s === 'HELEBAAN' || s === 'GENERAL' || s === 'BAANBREED') {
    return 'ALGEMEEN';
  }
  throw new Error(
    `Item #${itemIndex + 1}: ongeldige lus "${String(value ?? '')}". Gebruik A, B, C, PAR3 of ALGEMEEN.`
  );
}

function parseHoleStrict(value: unknown, itemIndex: number): number | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string') {
    const trimmed = value.trim().toLowerCase();
    if (!trimmed || trimmed === 'algemeen' || trimmed === 'hele lus' || trimmed === 'null') {
      return null;
    }
    const match = trimmed.match(/^(?:hole\s*)?([1-9])$/);
    if (match) return Number(match[1]);
    throw new Error(
      `Item #${itemIndex + 1}: ongeldige hole "${value}". Gebruik 1 t/m 9 of null (algemeen).`
    );
  }
  if (typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 9) {
    return value;
  }
  throw new Error(
    `Item #${itemIndex + 1}: ongeldige hole "${String(value)}". Gebruik 1 t/m 9 of null (algemeen).`
  );
}

function normalizeImportedPhotos(raw: unknown): SituationPhoto[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (p): p is Record<string, unknown> =>
        Boolean(p && typeof p === 'object' && typeof (p as Record<string, unknown>).url === 'string')
    )
    .map((p, idx) => ({
      id: String(p.id || `imported-photo-${idx}`),
      fileId: String(p.fileId || ''),
      url: String(p.url).trim(),
      caption: p.caption ? String(p.caption).trim() : undefined,
    }))
    .filter((p) => p.url.length > 0);
}

export function parseSituationsImportJson(rawText: string): CreateSituationInput[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Ongeldig JSON-bestand. Controleer of het bestand geldige JSON bevat.');
  }

  let rawList: unknown;
  if (Array.isArray(parsed)) {
    rawList = parsed;
  } else if (
    parsed &&
    typeof parsed === 'object' &&
    Array.isArray((parsed as { situations?: unknown }).situations)
  ) {
    rawList = (parsed as { situations: unknown[] }).situations;
  } else {
    throw new Error(
      'JSON moet een lijst van situaties zijn ([...]) of een backup-bestand ({ "situations": [...] }).'
    );
  }

  const list = rawList as unknown[];
  if (list.length === 0) {
    throw new Error('Het JSON-bestand bevat geen regelsituaties.');
  }

  return list.map((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Item #${idx + 1}: verwacht een object met situatiegegevens.`);
    }
    const obj = entry as Record<string, unknown>;
    const situation = String(obj.situation ?? '').trim();
    if (!situation) {
      throw new Error(`Item #${idx + 1}: het veld "situation" (De situatie) is verplicht.`);
    }

    const lus = parseLusStrict(obj.lus, idx);
    const hole = lus === 'ALGEMEEN' ? null : parseHoleStrict(obj.hole, idx);

    return {
      lus,
      hole,
      title: String(obj.title ?? '').trim(),
      situation,
      rule_applied: String(obj.rule_applied ?? '').trim(),
      notes: String(obj.notes ?? '').trim(),
      author: String(obj.author ?? '').trim(),
      photos: normalizeImportedPhotos(obj.photos),
    };
  });
}

export function buildSituationDuplicateKey(
  item: Pick<CreateSituationInput, 'lus' | 'hole' | 'situation'>
): string {
  const holePart = item.hole === null ? 'GEN' : String(item.hole);
  const textPart = item.situation.trim().replace(/\s+/g, ' ').toLowerCase();
  return `${item.lus}|${holePart}|${textPart}`;
}

export function buildSituationTitleKey(
  item: Pick<CreateSituationInput, 'lus' | 'hole' | 'title'>
): string | null {
  const titlePart = item.title.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!titlePart) return null;
  const holePart = item.hole === null ? 'GEN' : String(item.hole);
  return `${item.lus}|${holePart}|TITLE|${titlePart}`;
}

export function findMatchingExistingIndex(
  item: CreateSituationInput,
  existing: RuleSituation[]
): number {
  const titleKey = buildSituationTitleKey(item);
  if (titleKey) {
    const byTitle = existing.findIndex((s) => buildSituationTitleKey(s) === titleKey);
    if (byTitle !== -1) return byTitle;
  }
  const dupKey = buildSituationDuplicateKey(item);
  return existing.findIndex((s) => buildSituationDuplicateKey(s) === dupKey);
}

export function analyzeImportMatches(
  incoming: CreateSituationInput[],
  existing: RuleSituation[]
): { newCount: number; matchCount: number; matchedFlags: boolean[] } {
  let newCount = 0;
  let matchCount = 0;
  const matchedFlags: boolean[] = [];

  for (const item of incoming) {
    const isMatch = findMatchingExistingIndex(item, existing) !== -1;
    matchedFlags.push(isMatch);
    if (isMatch) {
      matchCount += 1;
    } else {
      newCount += 1;
    }
  }

  return { newCount, matchCount, matchedFlags };
}

export function partitionImportDuplicates(
  incoming: CreateSituationInput[],
  existing: RuleSituation[]
): { unique: CreateSituationInput[]; duplicateCount: number } {
  const working = [...existing];
  const unique: CreateSituationInput[] = [];
  let duplicateCount = 0;

  for (const item of incoming) {
    if (findMatchingExistingIndex(item, working) !== -1) {
      duplicateCount += 1;
    } else {
      unique.push(item);
      working.push({
        ...item,
        id: `temp-${working.length}`,
        created_at: '',
        updated_at: '',
      });
    }
  }

  return { unique, duplicateCount };
}
