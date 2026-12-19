import { ImageOff, Loader2, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { SituationPhoto } from '../types';

interface PhotoThumbnailProps {
  photo: SituationPhoto;
  onClick: () => void;
}

export function PhotoThumbnail({ photo, onClick }: PhotoThumbnailProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [retryKey, setRetryKey] = useState(0);

  const src =
    retryKey > 0 && !photo.url.startsWith('data:')
      ? `${photo.url}${photo.url.includes('?') ? '&' : '?'}retry=${retryKey}`
      : photo.url;

  return (
    <div className="group relative overflow-hidden rounded-lg border border-[#d8e4d9] bg-[#f5f7f5]">
      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-[#edf4ee]/80 text-[#2f7a32] animate-pulse">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-[10px] font-medium">Foto laden...</span>
        </div>
      )}

      {status === 'error' ? (
        <div className="flex h-28 w-full flex-col items-center justify-center gap-1.5 p-2 text-center text-slate-500">
          <ImageOff className="h-5 w-5 text-slate-400" />
          <span className="text-[11px] leading-tight">Foto kon niet laden</span>
          <button
            type="button"
            onClick={() => {
              setStatus('loading');
              setRetryKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#1f4d2b] border border-[#d8e4d9] hover:bg-[#edf4ee] cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            Opnieuw
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onClick}
          className="block h-28 w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2f7a32]"
          title={photo.caption || 'Klik om foto te vergroten'}
        >
          <img
            key={retryKey}
            src={src}
            alt={photo.caption || 'Foto van regelsituatie'}
            loading="lazy"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            className={`h-28 w-full object-cover transition-transform duration-200 group-hover:scale-105 ${
              status === 'loaded' ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </button>
      )}

      {photo.caption && status !== 'error' && (
        <div className="truncate border-t border-[#d8e4d9] bg-white px-2 py-1 text-[11px] text-slate-600">
          {photo.caption}
        </div>
      )}
    </div>
  );
}
