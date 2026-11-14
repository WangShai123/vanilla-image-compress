import { createCompressInstance } from '../core/instance';
import type { CompressOptions, ImgCompressInstance } from '../types';

let singletonInstance: ImgCompressInstance | null = null;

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
export function createImgCompress(
  options?: CompressOptions,
  singleton: boolean = true
): ImgCompressInstance {
  if (singleton && singletonInstance) {
    return singletonInstance;
  }

  const instance = createCompressInstance(options);

  if (singleton) {
    singletonInstance = instance;
  }

  return instance;
}

/**
 * 获取单例实例（如果不存在则创建）
 * @param options - 压缩配置选项（仅在首次创建时生效）
 * @returns 单例实例
 * @example
 * ```ts
 * const imgzip = getImgCompressInstance({ quality: 0.8 });
 * ```
 */
export function getImgCompressInstance(
  options?: CompressOptions
): ImgCompressInstance {
  if (!singletonInstance) {
    singletonInstance = createCompressInstance(options);
  }
  return singletonInstance;
}

/**
 * 重置单例实例（用于测试或重新配置）
 */
export function resetImgCompressInstance(): void {
  singletonInstance = null;
}
