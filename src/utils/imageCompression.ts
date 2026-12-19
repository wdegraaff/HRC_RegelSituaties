import { APP_CONFIG } from '../config';

export interface CompressedPhoto {
  fileName: string;
  mimeType: string;
  base64Data: string;
  previewUrl: string;
  sizeBytes: number;
}

/**
 * Verkleint en comprimeert een afbeelding in de browser (via Canvas) zodat
 * mobiele foto's (3-6 MB) snel en betrouwbaar (~150-250 KB) geüpload kunnen worden.
 */
export async function compressImageFile(
  file: File,
  maxDimension = APP_CONFIG.maxPhotoDimensionPx,
  quality = APP_CONFIG.photoJpegQuality
): Promise<CompressedPhoto> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`Bestand "${file.name}" is geen geldige afbeelding.`);
  }

  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(dataUrl);

  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser ondersteunt geen afbeelding-compressie.');
  }

  // Witte achtergrond voor transparante PNG's bij conversie naar JPEG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
  const base64Data = compressedDataUrl.split(',')[1] || '';
  const sizeBytes = Math.round((base64Data.length * 3) / 4);

  const safeBaseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');

  return {
    fileName: `${safeBaseName || 'foto'}.jpg`,
    mimeType: 'image/jpeg',
    base64Data,
    previewUrl: compressedDataUrl,
    sizeBytes,
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Kon bestand "${file.name}" niet lezen.`));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Kon afbeelding niet verwerken.'));
    img.src = src;
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
