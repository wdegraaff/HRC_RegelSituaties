import { ChevronLeft, ChevronRight, ExternalLink, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SituationPhoto } from '../types';

interface PhotoLightboxProps {
  photos: SituationPhoto[];
  initialIndex: number;
  onClose: () => void;
}

export function PhotoLightbox({ photos, initialIndex, onClose }: PhotoLightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const [loading, setLoading] = useState(true);

  const current = photos[index];

  useEffect(() => {
    setLoading(true);
  }, [index]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && photos.length > 1) {
        setIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
      if (e.key === 'ArrowRight' && photos.length > 1) {
        setIndex((prev) => (prev + 1) % photos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, photos.length]);

  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Foto bekijken"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] max-w-4xl flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex w-full items-center justify-between gap-3 text-white">
          <span className="text-xs font-medium text-white/80">
            Foto {index + 1} van {photos.length}
          </span>
          <div className="flex items-center gap-2">
            {!current.url.startsWith('data:') && (
              <a
                href={current.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/25"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Origineel
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="h-4 w-4" />
              Sluiten
            </button>
          </div>
        </div>

        <div className="relative flex min-h-[240px] min-w-[260px] items-center justify-center rounded-xl bg-black/40">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/85">
              <Loader2 className="h-7 w-7 animate-spin" />
              <span className="text-xs">Foto laden...</span>
            </div>
          )}

          <img
            src={current.url}
            alt={current.caption || 'Foto van regelsituatie'}
            onLoad={() => setLoading(false)}
            onError={() => setLoading(false)}
            className={`max-h-[76vh] max-w-[88vw] rounded-lg object-contain shadow-2xl transition-opacity ${
              loading ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev - 1 + photos.length) % photos.length)}
                aria-label="Vorige foto"
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % photos.length)}
                aria-label="Volgende foto"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {current.caption && (
          <p className="max-w-2xl text-center text-sm text-white/90">{current.caption}</p>
        )}
      </div>
    </div>
  );
}
