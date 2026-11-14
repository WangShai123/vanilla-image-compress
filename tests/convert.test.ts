import { describe, expect, it } from 'vite-plus/test';
import createImgCompress from '../src';

describe('convertBase64UrlToBlob', () => {
  const compressor = createImgCompress(undefined, false);

  it.each(['image/jpeg', 'image/webp'])(
    'preserves %s and decodes the bytes',
    async (mime) => {
      const blob = compressor.convertBase64UrlToBlob(
        `data:${mime};base64,AAH/`
      );

      expect(blob).toBeInstanceOf(Blob);
      expect(blob?.type).toBe(mime);
      expect(blob?.size).toBe(3);
      expect(new Uint8Array(await blob!.arrayBuffer())).toEqual(
        new Uint8Array([0, 1, 255])
      );
    }
  );

  it('preserves an empty MIME type', () => {
    const blob = compressor.convertBase64UrlToBlob('data:;base64,AA==');

    expect(blob?.type).toBe('');
    expect(blob?.size).toBe(1);
  });

  it('returns undefined when there is no matching MIME header', () => {
    expect(compressor.convertBase64UrlToBlob('AAH/')).toBeUndefined();
  });

  it('throws for malformed base64', () => {
    expect(() =>
      compressor.convertBase64UrlToBlob('data:image/webp;base64,%%%')
    ).toThrow();
  });
});
