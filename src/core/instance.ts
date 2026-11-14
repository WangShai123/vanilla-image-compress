import type { CompressOptions, ImgCompressInstance } from '../types';
import { convertBase64UrlToBlob } from './convert';

export function createCompressInstance(
  options?: CompressOptions
): ImgCompressInstance {
  const { type = 'jpeg', quality = 0.7, width, height } = options ?? {};
  const config = { type, quality, width, height };

  return {
    canvasDataURL(path: string, callback: (base64: string) => void): void {
      const img = new Image();
      img.src = path;

      img.onload = (e: Event): void => {
        const target = e.target as HTMLImageElement;
        const { width: originalWidth, height: originalHeight } = target;
        const scale = originalWidth / originalHeight;

        const w = config.width ?? originalWidth;
        const h = config.height ?? w / scale;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = w;
        canvas.height = h;

        ctx?.drawImage(target, 0, 0, w, h);

        const base64 = canvas.toDataURL(`image/${config.type}`, config.quality);
        callback(base64);
      };
    },

    photoCompress(file: Blob, callback: (base64: string) => void): void {
      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = (event: ProgressEvent<FileReader>): void => {
        const result = event.target?.result as string;
        this.canvasDataURL(result, callback);
      };
    },

    convertBase64UrlToBlob,
  };
}
