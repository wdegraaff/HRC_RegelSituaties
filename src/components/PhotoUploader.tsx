import { Camera, Loader2, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { APP_CONFIG } from '../config';
import type { SituationPhoto } from '../types';
import {
  compressImageFile,
  formatFileSize,
  type CompressedPhoto,
} from '../utils/imageCompression';

export interface PendingPhoto extends CompressedPhoto {
  localId: string;
  caption: string;
}

interface PhotoUploaderProps {
  existingPhotos?: SituationPhoto[];
  onRemoveExisting?: (photo: SituationPhoto) => void;
  pendingPhotos: PendingPhoto[];
  onChangePending: (next: PendingPhoto[]) => void;
  disabled?: boolean;
}

export function PhotoUploader({
  existingPhotos = [],
  onRemoveExisting,
  pendingPhotos,
  onChangePending,
  disabled = false,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalCount = existingPhotos.length + pendingPhotos.length;
  const remaining = Math.max(0, APP_CONFIG.maxPhotosPerSituation - totalCount);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    const selected = Array.from(files);
    if (selected.length > remaining) {
      setError(
        `Je kunt maximaal ${APP_CONFIG.maxPhotosPerSituation} foto's per situatie toevoegen (nog ${remaining} beschikbaar).`
      );
    }

    const toProcess = selected.slice(0, remaining);
    if (toProcess.length === 0) return;

    setCompressing(true);
    try {
      const added: PendingPhoto[] = [];
      for (const file of toProcess) {
        const compressed = await compressImageFile(file);
        added.push({
          ...compressed,
          localId: `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          caption: '',
        });
      }
      onChangePending([...pendingPhotos, ...added]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kon één of meer foto’s niet verwerken.');
    } finally {
      setCompressing(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
      if (cameraInputRef.current) {
        cameraInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-semibold text-[#1e2a1f]">
          Foto’s <span className="font-normal text-slate-500">(optioneel, max {APP_CONFIG.maxPhotosPerSituation})</span>
        </label>
        <span className="text-xs text-slate-500">
          {totalCount} / {APP_CONFIG.maxPhotosPerSituation} toegevoegd · worden automatisch verkleind
        </span>
      </div>

      {remaining > 0 && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!disabled && !compressing) {
              void handleFiles(e.dataTransfer.files);
            }
          }}
          className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#c7dac9] bg-[#f8fbf8] px-4 py-5 text-center transition-colors hover:border-[#2f7a32]"
        >
          {compressing ? (
            <div className="flex items-center gap-2 text-sm font-medium text-[#1f4d2b]">
              <Loader2 className="h-5 w-5 animate-spin text-[#2f7a32]" />
              <span>Foto’s verkleinen voor snelle upload...</span>
            </div>
          ) : (
            <>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#edf4ee] text-[#2f7a32]">
                <Camera className="h-5 w-5" />
              </div>
              <div className="text-xs text-slate-600">
                <span className="hidden sm:inline">Sleep foto’s hierheen of kies vanaf je computer</span>
                <span className="sm:hidden">Maak direct een foto of kies uit je galerij</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => cameraInputRef.current?.click()}
                  className="sm:hidden inline-flex items-center gap-1.5 rounded-lg bg-[#2f7a32] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#256228] disabled:opacity-50 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Foto maken
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2f7a32] bg-white px-3.5 py-2 sm:py-1.5 text-xs font-semibold text-[#1f4d2b] hover:bg-[#edf4ee] disabled:opacity-50 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span className="sm:hidden">Uit galerij</span>
                  <span className="hidden sm:inline">Foto’s kiezen</span>
                </button>
              </div>
            </>
          )}

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            disabled={disabled || compressing}
            onChange={(e) => void handleFiles(e.target.files)}
            className="hidden"
          />
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            disabled={disabled || compressing}
            onChange={(e) => void handleFiles(e.target.files)}
            className="hidden"
          />
        </div>
      )}

      {error && <p className="text-xs font-medium text-red-700">{error}</p>}

      {(existingPhotos.length > 0 || pendingPhotos.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {existingPhotos.map((photo) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-lg border border-[#d8e4d9] bg-white"
            >
              <div className="relative h-28 bg-[#f5f7f5]">
                <img
                  src={photo.url}
                  alt={photo.caption || 'Bestaande foto'}
                  className="h-28 w-full object-cover"
                />
                {onRemoveExisting && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onRemoveExisting(photo)}
                    title="Foto verwijderen"
                    className="absolute top-1.5 right-1.5 rounded-md bg-red-600/90 p-1.5 text-white hover:bg-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="px-2.5 py-1.5 text-[11px] text-slate-600 truncate">
                {photo.caption || 'Bestaande foto'}
              </div>
            </div>
          ))}

          {pendingPhotos.map((photo) => (
            <div
              key={photo.localId}
              className="overflow-hidden rounded-lg border border-[#2f7a32]/40 bg-white"
            >
              <div className="relative h-28 bg-[#f5f7f5]">
                <img
                  src={photo.previewUrl}
                  alt={photo.fileName}
                  className="h-28 w-full object-cover"
                />
                <span className="absolute bottom-1.5 left-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  Nieuw · {formatFileSize(photo.sizeBytes)}
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    onChangePending(pendingPhotos.filter((p) => p.localId !== photo.localId))
                  }
                  title="Foto verwijderen"
                  className="absolute top-1.5 right-1.5 rounded-md bg-red-600/90 p-1.5 text-white hover:bg-red-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="p-2">
                <input
                  type="text"
                  disabled={disabled}
                  value={photo.caption}
                  onChange={(e) =>
                    onChangePending(
                      pendingPhotos.map((p) =>
                        p.localId === photo.localId ? { ...p, caption: e.target.value } : p
                      )
                    )
                  }
                  placeholder="Bijschrift (optioneel)"
                  className="w-full rounded border border-[#d8e4d9] px-2 py-1 text-base sm:text-xs focus:border-[#2f7a32] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
