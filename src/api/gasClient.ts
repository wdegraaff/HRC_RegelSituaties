import { APP_CONFIG } from '../config';
import type {
  AppData,
  CreateSituationInput,
  ImportConflictMode,
  ImportSituationsResult,
  SituationPhoto,
  UpdateSituationInput,
  UploadPhotoInput,
} from '../types';
import { normalizeAppData, type ApiClient } from './index';

interface GasResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

async function callGas<T>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  if (!APP_CONFIG.apiUrl) {
    throw new Error('Geen Google Apps Script URL geconfigureerd.');
  }

  // Gebruik text/plain zodat browsers geen CORS OPTIONS preflight sturen
  const response = await fetch(APP_CONFIG.apiUrl, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({ action, ...payload }),
  });

  if (!response.ok) {
    throw new Error(`Serverfout bij verbinden met Google (${response.status}).`);
  }

  const json = (await response.json()) as GasResponse<T>;
  if (!json.ok) {
    throw new Error(json.error || 'Onbekende fout vanuit Google Apps Script.');
  }
  return json.data as T;
}

export const gasClient: ApiClient = {
  async fetchAllData(clubCode?: string): Promise<AppData> {
    return normalizeAppData(await callGas<AppData>('getAll', { clubCode: clubCode || '' }));
  },

  async uploadPhoto(
    photo: UploadPhotoInput,
    auth?: { clubCode?: string; adminToken?: string }
  ): Promise<SituationPhoto> {
    return callGas<SituationPhoto>('uploadPhoto', {
      fileName: photo.fileName,
      mimeType: photo.mimeType,
      base64Data: photo.base64Data,
      caption: photo.caption || '',
      lus: photo.lus || '',
      hole: photo.hole === null || photo.hole === undefined ? '' : photo.hole,
      title: photo.title || '',
      clubCode: auth?.clubCode || '',
      adminToken: auth?.adminToken || '',
    });
  },

  async createSituation(input: CreateSituationInput, clubCode?: string): Promise<AppData> {
    return normalizeAppData(
      await callGas<AppData>('createSituation', {
        ...input,
        clubCode: clubCode || '',
      })
    );
  },

  async loginAdmin(adminPassword: string): Promise<string> {
    const res = await callGas<{ token: string }>('loginAdmin', { adminPassword });
    return res.token;
  },

  async logoutAdmin(adminToken: string): Promise<void> {
    await callGas<{ ok: boolean }>('logoutAdmin', { adminToken });
  },

  async updateSituation(
    input: UpdateSituationInput,
    auth?: { adminToken?: string; clubCode?: string }
  ): Promise<AppData> {
    return normalizeAppData(
      await callGas<AppData>('updateSituation', {
        adminToken: auth?.adminToken || '',
        clubCode: auth?.clubCode || '',
        ...input,
      })
    );
  },

  async deleteSituation(adminToken: string, situationId: string): Promise<AppData> {
    return normalizeAppData(
      await callGas<AppData>('deleteSituation', {
        adminToken,
        situationId,
      })
    );
  },

  async importSituations(
    adminToken: string,
    items: CreateSituationInput[],
    conflictMode: ImportConflictMode
  ): Promise<ImportSituationsResult> {
    const res = await callGas<ImportSituationsResult>('importSituations', {
      adminToken,
      items,
      conflictMode,
    });
    return {
      data: normalizeAppData(res.data),
      addedCount: Number(res.addedCount || 0),
      updatedCount: Number(res.updatedCount || 0),
      skippedCount: Number(res.skippedCount || 0),
    };
  },
};
