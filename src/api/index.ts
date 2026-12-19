import { IS_DEMO_MODE } from '../config';
import type {
  AppData,
  CreateSituationInput,
  ImportConflictMode,
  ImportSituationsResult,
  LusId,
  RuleSituation,
  SituationPhoto,
  UpdateSituationInput,
  UploadPhotoInput,
} from '../types';
import { gasClient } from './gasClient';
import { mockClient } from './mockClient';

export interface ApiClient {
  fetchAllData(clubCode?: string): Promise<AppData>;
  uploadPhoto(
    photo: UploadPhotoInput,
    auth?: { clubCode?: string; adminToken?: string }
  ): Promise<SituationPhoto>;
  createSituation(input: CreateSituationInput, clubCode?: string): Promise<AppData>;
  loginAdmin(adminPassword: string): Promise<string>;
  logoutAdmin(adminToken: string): Promise<void>;
  updateSituation(
    input: UpdateSituationInput,
    auth?: { adminToken?: string; clubCode?: string }
  ): Promise<AppData>;
  deleteSituation(adminToken: string, situationId: string): Promise<AppData>;
  importSituations(
    adminToken: string,
    items: CreateSituationInput[],
    conflictMode: ImportConflictMode
  ): Promise<ImportSituationsResult>;
}

const VALID_LUSSEN = new Set<LusId>(['A', 'B', 'C', 'PAR3', 'ALGEMEEN']);

export function normalizeLus(value: unknown): LusId {
  const s = String(value || '').trim().toUpperCase();
  if (VALID_LUSSEN.has(s as LusId)) return s as LusId;
  if (s === 'PAR 3' || s === 'PAR-3' || s === 'P3') return 'PAR3';
  if (s === 'HELE BAAN' || s === 'GENERAL' || s === 'BAANBREED') return 'ALGEMEEN';
  return 'A';
}

export function normalizeHole(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (Number.isInteger(n) && n >= 1 && n <= 9) return n;
  return null;
}

export function normalizeSituation(raw: Partial<RuleSituation>): RuleSituation {
  const photos: SituationPhoto[] = Array.isArray(raw.photos)
    ? raw.photos
        .filter((p): p is SituationPhoto => Boolean(p && typeof p.url === 'string' && p.url.trim()))
        .map((p, idx) => ({
          id: String(p.id || `photo-${idx}`),
          fileId: String(p.fileId || ''),
          url: String(p.url),
          caption: p.caption ? String(p.caption) : undefined,
        }))
    : [];

  return {
    id: String(raw.id || ''),
    lus: normalizeLus(raw.lus),
    hole: normalizeHole(raw.hole),
    title: String(raw.title || '').trim(),
    situation: String(raw.situation || '').trim(),
    rule_applied: String(raw.rule_applied || '').trim(),
    notes: String(raw.notes || '').trim(),
    author: String(raw.author || '').trim(),
    photos,
    created_at: String(raw.created_at || new Date().toISOString()),
    updated_at: String(raw.updated_at || raw.created_at || new Date().toISOString()),
  };
}

export function normalizeAppData(raw: Partial<AppData>): AppData {
  const list = Array.isArray(raw.situations) ? raw.situations.map(normalizeSituation) : [];
  return {
    situations: list,
    requiresClubCodeForPost: Boolean(raw.requiresClubCodeForPost),
  };
}

export const apiClient: ApiClient = IS_DEMO_MODE ? mockClient : gasClient;
