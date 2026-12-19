import {
  Download,
  Image as ImageIcon,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { IS_DEMO_MODE } from '../config';
import type {
  CreateSituationInput,
  ImportConflictMode,
  RuleSituation,
  SituationPhoto,
} from '../types';
import {
  filterSituations,
  sortSituations,
  type HoleFilter,
  type LusFilter,
  type PhotoPresenceFilter,
  type RulePresenceFilter,
} from '../utils/filtering';
import { parseSituationsImportJson } from '../utils/jsonImport';
import { ImportPreviewModal } from './ImportPreviewModal';
import { SituationCard } from './SituationCard';
import { SituationFilterBar } from './SituationFilterBar';
import { SituationForm, type SituationFormPayload } from './SituationForm';

interface AdminPanelProps {
  situations: RuleSituation[];
  adminToken: string | null;
  isBusy: boolean;
  onLogin: (password: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onUpdateSituation: (id: string, payload: SituationFormPayload) => Promise<boolean>;
  onDeleteSituation: (situation: RuleSituation) => Promise<void>;
  onImportSituations: (
    items: CreateSituationInput[],
    conflictMode: ImportConflictMode
  ) => Promise<boolean>;
  onOpenPhotos: (photos: SituationPhoto[], index: number) => void;
}

export function AdminPanel({
  situations,
  adminToken,
  isBusy,
  onLogin,
  onLogout,
  onUpdateSituation,
  onDeleteSituation,
  onImportSituations,
  onOpenPhotos,
}: AdminPanelProps) {
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [editing, setEditing] = useState<RuleSituation | null>(null);
  const [lusFilter, setLusFilter] = useState<LusFilter>('ALL');
  const [holeFilter, setHoleFilter] = useState<HoleFilter>('ALL');
  const [ruleFilter, setRuleFilter] = useState<RulePresenceFilter>('ALL');
  const [photoFilter, setPhotoFilter] = useState<PhotoPresenceFilter>('ALL');
  const [search, setSearch] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importPreview, setImportPreview] = useState<{
    fileName: string;
    items: CreateSituationInput[];
  } | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const totalPhotos = useMemo(
    () => situations.reduce((sum, s) => sum + s.photos.length, 0),
    [situations]
  );

  const visibleSituations = useMemo(
    () =>
      sortSituations(
        filterSituations(situations, lusFilter, holeFilter, search, ruleFilter, photoFilter)
      ),
    [situations, lusFilter, holeFilter, search, ruleFilter, photoFilter]
  );

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      await onLogin(password);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Inloggen mislukt.');
    }
  };

  const handleExportBackup = () => {
    const json = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        club: 'Golfclub Princenbosch',
        count: situations.length,
        situations,
      },
      null,
      2
    );
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `regelsituaties-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSelectImportFile = async (files: FileList | null) => {
    setImportError(null);
    if (!files || files.length === 0) return;
    const file = files[0];
    try {
      const text = await file.text();
      const items = parseSituationsImportJson(text);
      setImportPreview({ fileName: file.name, items });
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Kon JSON-bestand niet inlezen.'
      );
    } finally {
      if (importInputRef.current) {
        importInputRef.current.value = '';
      }
    }
  };

  if (!adminToken) {
    return (
      <div className="mx-auto max-w-md py-6">
        <form
          onSubmit={(e) => void handleLoginSubmit(e)}
          className="rounded-xl border border-[#d8e4d9] bg-white p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf4ee] text-[#2f7a32]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1e2a1f]">Beheer inloggen</h2>
              <p className="text-xs text-slate-600">
                Alleen voor het bewerken of verwijderen van regelsituaties.
              </p>
            </div>
          </div>

          {IS_DEMO_MODE && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
              Testmodus wachtwoord: <code className="font-mono font-bold">demo123</code>
            </div>
          )}

          <input
            type="password"
            value={password}
            disabled={isBusy}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Beheerwachtwoord"
            autoFocus
            className="w-full rounded-lg border border-[#d8e4d9] px-3 py-2 text-base sm:text-sm focus:border-[#2f7a32] focus:outline-none"
          />

          {loginError && <p className="text-xs font-medium text-red-700">{loginError}</p>}

          <button
            type="submit"
            disabled={isBusy || !password}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2f7a32] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#256228] disabled:opacity-60 cursor-pointer"
          >
            {isBusy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Controleren...</span>
              </>
            ) : (
              <span>Inloggen</span>
            )}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Beheerbalk */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d8e4d9] bg-white p-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf4ee] text-[#2f7a32]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#1e2a1f]">Beheer — Regelsituaties</h2>
            <p className="text-xs text-slate-600 flex items-center gap-2">
              <span>{situations.length} situaties</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <ImageIcon className="h-3 w-3" />
                {totalPhotos} {totalPhotos === 1 ? 'foto' : 'foto’s'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => void handleSelectImportFile(e.target.files)}
          />
          <button
            type="button"
            disabled={isBusy}
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2f7a32] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#256228] disabled:opacity-60 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Importeren (JSON)
          </button>
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e4d9] bg-white px-3 py-1.5 text-xs font-semibold text-[#1f4d2b] hover:bg-[#edf4ee] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Backup (JSON)
          </button>
          <button
            type="button"
            onClick={() => void onLogout()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Uitloggen
          </button>
        </div>
      </div>

      {importError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          {importError}
        </div>
      )}

      {editing ? (
        <SituationForm
          initial={editing}
          isSubmitting={isBusy}
          submitLabel="Wijzigingen opslaan"
          onCancel={() => setEditing(null)}
          onSubmit={async (payload) => {
            const ok = await onUpdateSituation(editing.id, payload);
            if (ok) setEditing(null);
            return ok;
          }}
        />
      ) : (
        <>
          <SituationFilterBar
            situations={situations}
            lusFilter={lusFilter}
            holeFilter={holeFilter}
            ruleFilter={ruleFilter}
            photoFilter={photoFilter}
            searchQuery={search}
            searchPlaceholder="Zoek situatie om te bewerken of te verwijderen..."
            onChangeLus={setLusFilter}
            onChangeHole={setHoleFilter}
            onChangeRuleFilter={setRuleFilter}
            onChangePhotoFilter={setPhotoFilter}
            onChangeSearch={setSearch}
            onResetFilters={() => {
              setLusFilter('ALL');
              setHoleFilter('ALL');
              setRuleFilter('ALL');
              setPhotoFilter('ALL');
              setSearch('');
            }}
          />

          <div className="text-xs text-slate-600 px-1">
            <strong>{visibleSituations.length}</strong>{' '}
            {visibleSituations.length === 1 ? 'regelsituatie' : 'regelsituaties'} getoond
          </div>

          <div className="space-y-3">
            {visibleSituations.map((sit) => (
              <SituationCard
                key={sit.id}
                situation={sit}
                onOpenPhotos={onOpenPhotos}
                onEdit={(s) => setEditing(s)}
                onDelete={(s) => {
                  const label = s.title || s.situation.slice(0, 60);
                  if (
                    window.confirm(
                      `Weet je zeker dat je deze regelsituatie ("${label}") definitief wilt verwijderen? Eventuele gekoppelde foto's worden ook verwijderd.`
                    )
                  ) {
                    void onDeleteSituation(s);
                  }
                }}
              />
            ))}
            {visibleSituations.length === 0 && (
              <div className="rounded-xl border border-[#d8e4d9] bg-white p-8 text-center text-sm text-slate-500">
                Geen regelsituaties gevonden.
              </div>
            )}
          </div>
        </>
      )}

      {importPreview && (
        <ImportPreviewModal
          fileName={importPreview.fileName}
          items={importPreview.items}
          existingSituations={situations}
          isBusy={isBusy}
          onClose={() => setImportPreview(null)}
          onConfirmImport={onImportSituations}
        />
      )}
    </div>
  );
}
