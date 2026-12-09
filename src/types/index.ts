export interface CompressOptions {
  /** Output format. Defaults to webp. */
  type?: 'jpeg' | 'webp';
  /** JPEG or WebP quality from 0 to 1. Defaults to 0.7. */
  quality?: number;
  /** Output width in pixels. Defaults to the original width. */
  width?: number;
  /** Output height in pixels. Defaults to width / original aspect ratio. */
  height?: number;
}

export interface ImgCompressInstance {
  /** Load an image URL or data URL and return a data URL in the configured format via callback. */
  canvasDataURL: (path: string, callback: (base64: string) => void) => void;

  /** Read a Blob or File and return a data URL in the configured format via callback. */
  photoCompress: (file: Blob, callback: (base64: string) => void) => void;

  /** Decode a base64 data URL. Missing MIME headers return undefined; invalid base64 can throw. */
  convertBase64UrlToBlob: (urlData: string) => Blob | undefined;
}
