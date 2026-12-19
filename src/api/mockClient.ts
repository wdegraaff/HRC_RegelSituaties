import { APP_CONFIG } from '../config';
import type {
  AppData,
  CreateSituationInput,
  ImportConflictMode,
  ImportSituationsResult,
  RuleSituation,
  SituationPhoto,
  UpdateSituationInput,
  UploadPhotoInput,
} from '../types';
import { findMatchingExistingIndex } from '../utils/jsonImport';
import { normalizeAppData, type ApiClient } from './index';
import { createSampleSituations } from './sampleData';

const LS_DEMO_DATA_KEY = 'princenbosch_rules_demo_v2';
const DEMO_TOKEN = 'demo-admin-session-token';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function readDemoStore(): RuleSituation[] {
  try {
    const raw = localStorage.getItem(LS_DEMO_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RuleSituation[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // negeer ongeldige localStorage data
  }
  const fresh = createSampleSituations();
  writeDemoStore(fresh);
  return fresh;
}

function writeDemoStore(situations: RuleSituation[]): void {
  localStorage.setItem(LS_DEMO_DATA_KEY, JSON.stringify(situations));
}

export function resetDemoStore(): AppData {
  const fresh = createSampleSituations();
  writeDemoStore(fresh);
  return normalizeAppData({ situations: fresh, requiresClubCodeForPost: false });
}

export const mockClient: ApiClient = {
  async fetchAllData(): Promise<AppData> {
    await delay(450);
    return normalizeAppData({
      situations: readDemoStore(),
      requiresClubCodeForPost: false,
    });
  },

  async uploadPhoto(photo: UploadPhotoInput): Promise<SituationPhoto> {
    await delay(350);
    const id = `demo-photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    return {
      id,
      fileId: id,
      url: `data:${photo.mimeType};base64,${photo.base64Data}`,
      caption: photo.caption || undefined,
    };
  },

  async createSituation(input: CreateSituationInput): Promise<AppData> {
    await delay(450);
    const now = new Date().toISOString();
    const created: RuleSituation = {
      id: `sit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      lus: input.lus,
      hole: input.hole,
      title: input.title.trim(),
      situation: input.situation.trim(),
      rule_applied: input.rule_applied.trim(),
      notes: input.notes.trim(),
      author: input.author.trim(),
      photos: input.photos,
      created_at: now,
      updated_at: now,
    };
    const next = [created, ...readDemoStore()];
    writeDemoStore(next);
    return normalizeAppData({ situations: next, requiresClubCodeForPost: false });
  },

  async loginAdmin(adminPassword: string): Promise<string> {
    await delay(300);
    if (adminPassword !== APP_CONFIG.demoAdminPassword) {
      throw new Error('Onjuist beheerwachtwoord. (In Testmodus is dit: demo123)');
    }
    return DEMO_TOKEN;
  },

  async logoutAdmin(): Promise<void> {
    await delay(150);
  },

  async updateSituation(
    input: UpdateSituationInput,
    auth?: { adminToken?: string; clubCode?: string }
  ): Promise<AppData> {
    await delay(400);
    if (auth?.adminToken && auth.adminToken !== DEMO_TOKEN) {
      throw new Error('ADMIN_SESSION_EXPIRED');
    }
    const now = new Date().toISOString();
    const list = readDemoStore();
    const idx = list.findIndex((s) => s.id === input.id);
    if (idx === -1) {
      throw new Error('Regelsituatie niet gevonden.');
    }
    const updated: RuleSituation = {
      ...list[idx],
      lus: input.lus,
      hole: input.hole,
      title: input.title.trim(),
      situation: input.situation.trim(),
      rule_applied: input.rule_applied.trim(),
      notes: input.notes.trim(),
      author: input.author.trim(),
      photos: input.photos,
      updated_at: now,
    };
    const next = [...list];
    next[idx] = updated;
    writeDemoStore(next);
    return normalizeAppData({ situations: next, requiresClubCodeForPost: false });
  },

  async deleteSituation(adminToken: string, situationId: string): Promise<AppData> {
    await delay(350);
    if (adminToken !== DEMO_TOKEN) {
      throw new Error('ADMIN_SESSION_EXPIRED');
    }
    const next = readDemoStore().filter((s) => s.id !== situationId);
    writeDemoStore(next);
    return normalizeAppData({ situations: next, requiresClubCodeForPost: false });
  },

  async importSituations(
    adminToken: string,
    items: CreateSituationInput[],
    conflictMode: ImportConflictMode
  ): Promise<ImportSituationsResult> {
    await delay(550);
    if (adminToken !== DEMO_TOKEN) {
      throw new Error('ADMIN_SESSION_EXPIRED');
    }
    const next = [...readDemoStore()];
    const created: RuleSituation[] = [];
    const baseTime = Date.now();
    let updatedCount = 0;
    let skippedCount = 0;

    items.forEach((item, idx) => {
      const ts = new Date(baseTime + idx).toISOString();
      const matchIdx =
        conflictMode === 'add' ? -1 : findMatchingExistingIndex(item, next);

      if (matchIdx !== -1) {
        if (conflictMode === 'skip') {
          skippedCount += 1;
          return;
        }
        const prev = next[matchIdx];
        next[matchIdx] = {
          ...prev,
          lus: item.lus,
          hole: item.hole,
          title: item.title.trim() || prev.title,
          situation: item.situation.trim(),
          rule_applied: item.rule_applied.trim() || prev.rule_applied,
          notes: item.notes.trim() || prev.notes,
          author: item.author.trim() || prev.author,
          photos: item.photos.length > 0 ? item.photos : prev.photos,
          updated_at: ts,
        };
        updatedCount += 1;
        return;
      }

      const fresh: RuleSituation = {
        id: `sit-${baseTime}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        lus: item.lus,
        hole: item.hole,
        title: item.title.trim(),
        situation: item.situation.trim(),
        rule_applied: item.rule_applied.trim(),
        notes: item.notes.trim(),
        author: item.author.trim(),
        photos: item.photos,
        created_at: ts,
        updated_at: ts,
      };
      created.push(fresh);
      next.unshift(fresh);
    });

    writeDemoStore(next);
    return {
      data: normalizeAppData({ situations: next, requiresClubCodeForPost: false }),
      addedCount: created.length,
      updatedCount,
      skippedCount,
    };
  },
};
