export type LusId = 'A' | 'B' | 'C' | 'PAR3' | 'ALGEMEEN';

export interface LusInfo {
  id: LusId;
  label: string;
  shortLabel: string;
  description: string;
}

export const LUSSEN: readonly LusInfo[] = [
  { id: 'A', label: 'Lus A', shortLabel: 'A', description: '9 holes (A1 t/m A9)' },
  { id: 'B', label: 'Lus B', shortLabel: 'B', description: '9 holes (B1 t/m B9)' },
  { id: 'C', label: 'Lus C', shortLabel: 'C', description: '9 holes (C1 t/m C9)' },
  { id: 'PAR3', label: 'Par 3', shortLabel: 'Par 3', description: '9 holes (Par 3 baan)' },
  {
    id: 'ALGEMEEN',
    label: 'Algemeen',
    shortLabel: 'Algemeen',
    description: 'Hele baan (niet lusgebonden)',
  },
] as const;

export const HOLES: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export interface SituationPhoto {
  id: string;
  fileId: string;
  url: string;
  caption?: string;
}

export interface RuleSituation {
  id: string;
  lus: LusId;
  /** null = Algemeen (hele lus), 1..9 = specifieke hole */
  hole: number | null;
  title: string;
  situation: string;
  rule_applied: string;
  notes: string;
  author: string;
  photos: SituationPhoto[];
  created_at: string;
  updated_at: string;
}

export interface AppData {
  situations: RuleSituation[];
  requiresClubCodeForPost: boolean;
}

export interface CreateSituationInput {
  lus: LusId;
  hole: number | null;
  title: string;
  situation: string;
  rule_applied: string;
  notes: string;
  author: string;
  photos: SituationPhoto[];
}

export interface UpdateSituationInput extends CreateSituationInput {
  id: string;
  removedPhotoFileIds?: string[];
}

export interface UploadPhotoInput {
  fileName: string;
  mimeType: string;
  base64Data: string;
  caption?: string;
  lus?: LusId;
  hole?: number | null;
  title?: string;
}

export interface ProgressState {
  message: string;
  detail?: string;
  /** 0..100, optioneel voor voortgangsbalk */
  percent?: number;
}

export type ImportConflictMode = 'update' | 'skip' | 'add';

export interface ImportSituationsResult {
  data: AppData;
  addedCount: number;
  updatedCount: number;
  skippedCount: number;
}
