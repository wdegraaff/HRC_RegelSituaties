import {
  BookOpen,
  CheckCircle2,
  Flag,
  KeyRound,
  Lock,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { apiClient } from './api';
import { resetDemoStore } from './api/mockClient';
import { AdminPanel } from './components/AdminPanel';
import { BlockingOverlay } from './components/BlockingOverlay';
import { DemoBanner } from './components/DemoBanner';
import { OverviewView } from './components/OverviewView';
import { PhotoLightbox } from './components/PhotoLightbox';
import { SituationDetailModal } from './components/SituationDetailModal';
import { SituationForm, type SituationFormPayload } from './components/SituationForm';
import { SkeletonList } from './components/SkeletonList';
import { APP_CONFIG, IS_DEMO_MODE } from './config';
import type {
  AppData,
  CreateSituationInput,
  ImportConflictMode,
  LusId,
  ProgressState,
  RuleSituation,
  SituationPhoto,
} from './types';
import { formatDutchTime } from './utils/dates';
import type { HoleFilter, LusFilter } from './utils/filtering';

type MainMode = 'public' | 'admin';
type PublicTab = 'overview' | 'create';

const LS_CLUB_CODE_KEY = 'princenbosch_rules_club_code';

export function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const [clubCode, setClubCode] = useState<string>(
    () => localStorage.getItem(LS_CLUB_CODE_KEY) || ''
  );
  const [needsReadClubCode, setNeedsReadClubCode] = useState(false);
  const [clubCodeInput, setClubCodeInput] = useState('');
  const [clubCodeError, setClubCodeError] = useState<string | null>(null);

  const [mode, setMode] = useState<MainMode>(() =>
    window.location.hash.toLowerCase() === '#beheer' ? 'admin' : 'public'
  );
  const [publicTab, setPublicTab] = useState<PublicTab>('overview');
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [prefillLus, setPrefillLus] = useState<LusId>('A');
  const [prefillHole, setPrefillHole] = useState<number | null>(null);

  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedSituationId, setSelectedSituationId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{
    photos: SituationPhoto[];
    index: number;
  } | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.toLowerCase() === '#beheer') {
        setMode('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const loadData = useCallback(
    async (overrideClubCode?: string, isManualRefresh = false) => {
      const activeCode = overrideClubCode !== undefined ? overrideClubCode : clubCode;
      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsInitialLoading(true);
      }

      try {
        const fetched = await apiClient.fetchAllData(activeCode);
        setData(fetched);
        setLastSyncedAt(new Date());
        setNeedsReadClubCode(false);
        setClubCodeError(null);
        if (isManualRefresh) {
          showToast('success', 'Gegevens zijn bijgewerkt vanuit de database.');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Kon gegevens niet laden.';
        if (msg.includes('CLUB_CODE_REQUIRED')) {
          setNeedsReadClubCode(true);
          if (overrideClubCode !== undefined) {
            setClubCodeError('Onjuiste toegangscode. Probeer het opnieuw.');
          }
        } else {
          showToast('error', msg);
        }
      } finally {
        setIsInitialLoading(false);
        setIsRefreshing(false);
      }
    },
    [clubCode, showToast]
  );

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmitReadClubCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = clubCodeInput.trim();
    if (!trimmed) return;
    localStorage.setItem(LS_CLUB_CODE_KEY, trimmed);
    setClubCode(trimmed);
    await loadData(trimmed);
  };

  const handleSwitchMode = (nextMode: MainMode) => {
    setMode(nextMode);
    if (nextMode === 'public' && window.location.hash.toLowerCase() === '#beheer') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const uploadPendingPhotos = async (
    payload: SituationFormPayload,
    auth: { clubCode?: string; adminToken?: string }
  ): Promise<SituationPhoto[]> => {
    const uploaded: SituationPhoto[] = [];
    const total = payload.pendingPhotos.length;

    for (let i = 0; i < total; i++) {
      const item = payload.pendingPhotos[i];
      const percent = Math.round(((i + 0.5) / (total + 1)) * 100);
      setProgress({
        message: `Foto ${i + 1} van ${total} uploaden...`,
        detail: `Opslaan in Google Drive (${item.fileName})`,
        percent,
      });

      const savedPhoto = await apiClient.uploadPhoto(
        {
          fileName: item.fileName,
          mimeType: item.mimeType,
          base64Data: item.base64Data,
          caption: item.caption.trim() || undefined,
          lus: payload.lus,
          hole: payload.hole,
          title: payload.title,
        },
        auth
      );
      uploaded.push(savedPhoto);
    }

    return uploaded;
  };

  const handleCreateSituation = async (payload: SituationFormPayload): Promise<boolean> => {
    const activeCode = payload.clubCode || clubCode;
    if (payload.clubCode) {
      localStorage.setItem(LS_CLUB_CODE_KEY, payload.clubCode);
      setClubCode(payload.clubCode);
    }

    try {
      const uploadedPhotos = await uploadPendingPhotos(payload, { clubCode: activeCode });

      setProgress({
        message: 'Regelsituatie opslaan in database...',
        detail: 'Gegevens worden weggeschreven naar Google Sheets',
        percent: payload.pendingPhotos.length > 0 ? 92 : undefined,
      });

      const updated = await apiClient.createSituation(
        {
          lus: payload.lus,
          hole: payload.hole,
          title: payload.title,
          situation: payload.situation,
          rule_applied: payload.rule_applied,
          notes: payload.notes,
          author: payload.author,
          photos: uploadedPhotos,
        },
        activeCode
      );

      setData(updated);
      setLastSyncedAt(new Date());
      setPublicTab('overview');
      showToast('success', 'Regelsituatie is opgeslagen in de database!');
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Opslaan mislukt. Probeer het opnieuw.';
      if (msg.includes('CLUB_CODE_REQUIRED')) {
        showToast('error', 'Onjuiste clubcode. Controleer de code en probeer het opnieuw.');
      } else {
        showToast('error', msg);
      }
      return false;
    } finally {
      setProgress(null);
    }
  };

  const handleAdminError = (err: unknown, fallback: string) => {
    const msg = err instanceof Error ? err.message : fallback;
    if (msg.includes('ADMIN_SESSION_EXPIRED')) {
      setAdminToken(null);
      showToast('error', 'Je beheersessie is verlopen. Log opnieuw in.');
      return;
    }
    showToast('error', msg);
  };

  const handleAdminLogin = async (password: string) => {
    setProgress({ message: 'Beheerwachtwoord controleren...' });
    try {
      const token = await apiClient.loginAdmin(password);
      setAdminToken(token);
      showToast('success', 'Ingelogd in Beheer.');
    } finally {
      setProgress(null);
    }
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      setProgress({ message: 'Uitloggen uit Beheer...' });
      try {
        await apiClient.logoutAdmin(adminToken);
      } catch {
        // negeer netwerkfout bij uitloggen
      } finally {
        setProgress(null);
      }
    }
    setAdminToken(null);
    showToast('success', 'Uitgelogd uit Beheer.');
  };

  const handlePublicUpdateSituation = async (
    id: string,
    payload: SituationFormPayload
  ): Promise<boolean> => {
    const activeCode = payload.clubCode || clubCode;
    if (payload.clubCode) {
      localStorage.setItem(LS_CLUB_CODE_KEY, payload.clubCode);
      setClubCode(payload.clubCode);
    }

    try {
      const newPhotos = await uploadPendingPhotos(payload, { clubCode: activeCode });
      setProgress({
        message: 'Wijzigingen opslaan in database...',
        detail: 'Google Sheet wordt bijgewerkt',
        percent: payload.pendingPhotos.length > 0 ? 92 : undefined,
      });

      const updated = await apiClient.updateSituation(
        {
          id,
          lus: payload.lus,
          hole: payload.hole,
          title: payload.title,
          situation: payload.situation,
          rule_applied: payload.rule_applied,
          notes: payload.notes,
          author: payload.author,
          photos: [...payload.existingPhotos, ...newPhotos],
          removedPhotoFileIds: payload.removedPhotoFileIds,
        },
        { clubCode: activeCode }
      );

      setData(updated);
      setLastSyncedAt(new Date());
      showToast('success', 'Regelsituatie is bijgewerkt!');
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Bijwerken mislukt.';
      if (msg.includes('CLUB_CODE_REQUIRED')) {
        showToast('error', 'Onjuiste clubcode. Controleer de code en probeer het opnieuw.');
      } else {
        showToast('error', msg);
      }
      return false;
    } finally {
      setProgress(null);
    }
  };

  const handleUpdateSituation = async (
    id: string,
    payload: SituationFormPayload
  ): Promise<boolean> => {
    if (!adminToken) return false;
    try {
      const newPhotos = await uploadPendingPhotos(payload, { adminToken });
      setProgress({
        message: 'Wijzigingen opslaan in database...',
        detail: 'Google Sheet wordt bijgewerkt',
        percent: payload.pendingPhotos.length > 0 ? 92 : undefined,
      });

      const updated = await apiClient.updateSituation(
        {
          id,
          lus: payload.lus,
          hole: payload.hole,
          title: payload.title,
          situation: payload.situation,
          rule_applied: payload.rule_applied,
          notes: payload.notes,
          author: payload.author,
          photos: [...payload.existingPhotos, ...newPhotos],
          removedPhotoFileIds: payload.removedPhotoFileIds,
        },
        { adminToken }
      );

      setData(updated);
      setLastSyncedAt(new Date());
      showToast('success', 'Regelsituatie is bijgewerkt!');
      return true;
    } catch (err) {
      handleAdminError(err, 'Bijwerken mislukt.');
      return false;
    } finally {
      setProgress(null);
    }
  };

  const handleDeleteSituation = async (situation: RuleSituation) => {
    if (!adminToken) return;
    setProgress({
      message: 'Regelsituatie verwijderen...',
      detail: 'Wordt verwijderd uit Google Sheets en Google Drive',
    });
    try {
      const updated = await apiClient.deleteSituation(adminToken, situation.id);
      setData(updated);
      setLastSyncedAt(new Date());
      showToast('success', 'Regelsituatie is verwijderd.');
    } catch (err) {
      handleAdminError(err, 'Verwijderen mislukt.');
    } finally {
      setProgress(null);
    }
  };

  const handleImportSituations = async (
    items: CreateSituationInput[],
    conflictMode: ImportConflictMode
  ): Promise<boolean> => {
    if (!adminToken) return false;
    setProgress({
      message: `Bezig met importeren van ${items.length} ${items.length === 1 ? 'regelsituatie' : 'regelsituaties'}...`,
      detail: 'Gegevens worden verwerkt in Google Sheets',
    });
    try {
      const res = await apiClient.importSituations(adminToken, items, conflictMode);
      setData(res.data);
      setLastSyncedAt(new Date());
      const parts: string[] = [];
      if (res.addedCount > 0) parts.push(`${res.addedCount} toegevoegd`);
      if (res.updatedCount > 0) parts.push(`${res.updatedCount} bijgewerkt`);
      if (res.skippedCount > 0) parts.push(`${res.skippedCount} overgeslagen`);
      showToast(
        'success',
        parts.length > 0 ? `Import voltooid: ${parts.join(', ')}.` : 'Import voltooid.'
      );
      return true;
    } catch (err) {
      handleAdminError(err, 'Importeren mislukt.');
      return false;
    } finally {
      setProgress(null);
    }
  };

  const handleResetDemo = () => {
    if (!window.confirm('Alle lokale testgegevens terugzetten naar de beginstand?')) return;
    const fresh = resetDemoStore();
    setData(fresh);
    setLastSyncedAt(new Date());
    showToast('success', 'Testgegevens zijn hersteld.');
  };

  const handleStartNewForFilter = (lus: LusFilter, hole: HoleFilter) => {
    setPrefillLus(lus === 'ALL' ? 'A' : lus);
    setPrefillHole(lus === 'ALGEMEEN' ? null : typeof hole === 'number' ? hole : null);
    setPublicTab('create');
  };

  const totalSituations = data?.situations.length ?? 0;
  const selectedSituation =
    data?.situations.find((s) => s.id === selectedSituationId) ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7f5] text-[#1e2a1f]">
      <BlockingOverlay progress={progress} />

      {IS_DEMO_MODE && <DemoBanner onReset={handleResetDemo} />}

      {/* Compacte groen-witte header (zelfde stijl als Referee_Program) */}
      <header className="bg-[#1f4d2b] text-white shadow-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white">
              <Flag className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold leading-tight">
                {APP_CONFIG.appName} — {APP_CONFIG.clubName}
              </h1>
              <p className="text-xs text-white/75">
                Overzicht per lus (A, B, C, Par 3), per hole &amp; algemeen (hele baan)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lastSyncedAt && !isInitialLoading && (
              <span className="hidden md:inline-flex items-center text-[11px] text-white/70 mr-1">
                Bijgewerkt om {formatDutchTime(lastSyncedAt)}
              </span>
            )}

            <button
              type="button"
              disabled={isRefreshing || isInitialLoading || progress !== null}
              onClick={() => void loadData(undefined, true)}
              title="Gegevens opnieuw laden uit database"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/12 px-2.5 py-1.5 text-xs font-medium hover:bg-white/20 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing || isInitialLoading ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">
                {isRefreshing ? 'Laden...' : 'Vernieuwen'}
              </span>
            </button>

            {mode === 'admin' ? (
              <button
                type="button"
                onClick={() => handleSwitchMode('public')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#1f4d2b] hover:bg-[#edf4ee] cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Terug naar Overzicht
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSwitchMode('admin')}
                title="Beheer (wachtwoord vereist)"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-white/65 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Beheer</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Toast melding */}
      {toast && (
        <div className="fixed top-20 inset-x-4 sm:inset-x-auto sm:top-24 sm:right-4 z-40 sm:max-w-md">
          <div
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-lg ${
              toast.type === 'success'
                ? 'border-[#bdd9bf] bg-[#edf6ee] text-[#1f4d2b]'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2f7a32]" />
            ) : (
              <XCircle className="h-5 w-5 shrink-0 text-red-600" />
            )}
            <span className="font-medium">{toast.text}</span>
          </div>
        </div>
      )}

      {/* Hoofdinhoud */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {needsReadClubCode ? (
          <div className="mx-auto max-w-md py-10">
            <form
              onSubmit={(e) => void handleSubmitReadClubCode(e)}
              className="rounded-xl border border-[#d8e4d9] bg-white p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf4ee] text-[#2f7a32]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1e2a1f]">Toegangscode vereist</h2>
                  <p className="text-xs text-slate-600">
                    Vul de gedeelde code in om de regelsituaties te bekijken.
                  </p>
                </div>
              </div>
              <input
                type="password"
                value={clubCodeInput}
                onChange={(e) => setClubCodeInput(e.target.value)}
                placeholder="Toegangscode"
                autoFocus
                className="w-full rounded-lg border border-[#d8e4d9] px-3 py-2 text-base sm:text-sm focus:border-[#2f7a32] focus:outline-none"
              />
              {clubCodeError && (
                <p className="text-xs font-medium text-red-700">{clubCodeError}</p>
              )}
              <button
                type="submit"
                className="w-full rounded-lg bg-[#2f7a32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#256228] cursor-pointer"
              >
                Open overzicht
              </button>
            </form>
          </div>
        ) : isInitialLoading && !data ? (
          <SkeletonList />
        ) : mode === 'admin' ? (
          <AdminPanel
            situations={data?.situations ?? []}
            adminToken={adminToken}
            isBusy={progress !== null}
            onLogin={handleAdminLogin}
            onLogout={handleAdminLogout}
            onUpdateSituation={handleUpdateSituation}
            onDeleteSituation={handleDeleteSituation}
            onImportSituations={handleImportSituations}
            onOpenPhotos={(photos, index) => setLightbox({ photos, index })}
          />
        ) : (
          <div className="space-y-5">
            {/* Prominente 2-koloms tab-navigatie */}
            <nav aria-label="Hoofdnavigatie" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPublicTab('overview')}
                className={`group flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition-all cursor-pointer ${
                  publicTab === 'overview'
                    ? 'border-[#2f7a32] bg-[#2f7a32] text-white shadow-md'
                    : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:border-[#2f7a32]/60 hover:bg-[#f7faf7] shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      publicTab === 'overview'
                        ? 'bg-white/20 text-white'
                        : 'bg-[#edf4ee] text-[#2f7a32]'
                    }`}
                  >
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm sm:text-base font-bold leading-tight">
                      Alle regelsituaties
                    </div>
                    <div
                      className={`text-xs truncate ${
                        publicTab === 'overview' ? 'text-white/85' : 'text-slate-500'
                      }`}
                    >
                      Filter op Lus A, B, C, Par 3 en per hole
                    </div>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                    publicTab === 'overview'
                      ? 'bg-white text-[#1f4d2b]'
                      : 'bg-[#edf4ee] text-[#246027]'
                  }`}
                >
                  {totalSituations}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPublicTab('create')}
                className={`group flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition-all cursor-pointer ${
                  publicTab === 'create'
                    ? 'border-[#2f7a32] bg-[#2f7a32] text-white shadow-md'
                    : 'border-[#d8e4d9] bg-white text-[#1e2a1f] hover:border-[#2f7a32]/60 hover:bg-[#f7faf7] shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      publicTab === 'create'
                        ? 'bg-white/20 text-white'
                        : 'bg-[#edf4ee] text-[#2f7a32]'
                    }`}
                  >
                    <PlusCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm sm:text-base font-bold leading-tight">
                      Nieuwe situatie melden
                    </div>
                    <div
                      className={`text-xs truncate ${
                        publicTab === 'create' ? 'text-white/85' : 'text-slate-500'
                      }`}
                    >
                      Situatie, regel, notities &amp; foto’s toevoegen
                    </div>
                  </div>
                </div>
              </button>
            </nav>

            {publicTab === 'overview' ? (
              <OverviewView
                situations={data?.situations ?? []}
                onOpenDetail={(sit) => setSelectedSituationId(sit.id)}
                onStartNewForFilter={handleStartNewForFilter}
              />
            ) : (
              <SituationForm
                defaultLus={prefillLus}
                defaultHole={prefillHole}
                requiresClubCode={Boolean(data?.requiresClubCodeForPost)}
                savedClubCode={clubCode}
                isSubmitting={progress !== null}
                onSubmit={handleCreateSituation}
              />
            )}
          </div>
        )}
      </main>

      {/* Bescheiden interne footer */}
      <footer className="border-t border-[#d8e4d9] bg-white py-3 px-4 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <span>
            Interne regelbank voor {APP_CONFIG.clubName} — geen officiële website van de golfclub.
          </span>
          <button
            type="button"
            onClick={() => handleSwitchMode(mode === 'admin' ? 'public' : 'admin')}
            className="inline-flex items-center gap-1 text-slate-400 hover:text-[#1f4d2b] transition-colors cursor-pointer"
          >
            <Lock className="h-3 w-3" />
            {mode === 'admin' ? 'Terug naar Overzicht' : 'Beheer (wachtwoord)'}
          </button>
        </div>
      </footer>

      {selectedSituation && (
        <SituationDetailModal
          situation={selectedSituation}
          requiresClubCode={Boolean(data?.requiresClubCodeForPost)}
          savedClubCode={clubCode}
          isSubmitting={progress !== null}
          onClose={() => setSelectedSituationId(null)}
          onOpenPhotos={(photos, index) => setLightbox({ photos, index })}
          onSaveEdit={handlePublicUpdateSituation}
        />
      )}

      {lightbox && (
        <PhotoLightbox
          photos={lightbox.photos}
          initialIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}

export default App;
