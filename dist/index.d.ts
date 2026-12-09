interface CompressOptions {
  /** Output format. Defaults to webp. */
  type?: 'jpeg' | 'webp';
  /** JPEG or WebP quality from 0 to 1. Defaults to 0.7. */
  quality?: number;
  /** Output width in pixels. Defaults to the original width. */
  width?: number;
  /** Output height in pixels. Defaults to width / original aspect ratio. */
  height?: number;
}
interface ImgCompressInstance {
  /** Load an image URL or data URL and return a data URL in the configured format via callback. */
  canvasDataURL: (path: string, callback: (base64: string) => void) => void;
  /** Read a Blob or File and return a data URL in the configured format via callback. */
  photoCompress: (file: Blob, callback: (base64: string) => void) => void;
  /** Decode a base64 data URL. Missing MIME headers return undefined; invalid base64 can throw. */
  convertBase64UrlToBlob: (urlData: string) => Blob | undefined;
}
/**
 * 创建图片压缩实例
 * @param options - 压缩配置选项
 * @param singleton - 是否返回单例，默认 true
 * @returns 图片压缩实例
 * @example
 * ```ts
 * // 获取单例实例（默认）
 * const imgzip = createImgCompress({ quality: 0.8, width: 800 });
 *
 * // 创建新实例
 * const imgzip2 = createImgCompress({ quality: 0.9 }, false);
 * ```
 */
export declare function createImgCompress(options?: CompressOptions, singleton?: boolean): ImgCompressInstance;
/**
 * 获取单例实例（如果不存在则创建）
 * @param options - 压缩配置选项（仅在首次创建时生效）
 * @returns 单例实例
 * @example
 * ```ts
 * const imgzip = getImgCompressInstance({ quality: 0.8 });
 * ```
 */
export declare function getImgCompressInstance(options?: CompressOptions): ImgCompressInstance;
/**
 * 重置单例实例（用于测试或重新配置）
 */
export declare function resetImgCompressInstance(): void;
export { type CompressOptions, type ImgCompressInstance, createImgCompress as default };