// @vitest-environment jsdom

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';
import createImgCompress from '../src';
import type { CompressOptions } from '../src';

describe('image compression', () => {
  let images: HTMLImageElement[];
  const drawImage = vi.fn();
  const toDataURL = vi.fn();

  beforeEach(() => {
    images = [];
    drawImage.mockReset();
    toDataURL.mockReset();
    toDataURL.mockImplementation((type: string) => `data:${type};base64,AA==`);

    vi.spyOn(HTMLImageElement.prototype, 'src', 'set').mockImplementation(
      function (this: HTMLImageElement, value: string) {
        this.setAttribute('src', value);
        this.width = 400;
        this.height = 200;
        images.push(this);
      }
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(
      toDataURL
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('accepts only jpeg and webp in the public format type', () => {
    expectTypeOf<CompressOptions['type']>().toEqualTypeOf<
      'jpeg' | 'webp' | undefined
    >();
  });

  it.each([
    { options: undefined, mime: 'image/jpeg', quality: 0.7 },
    { options: {}, mime: 'image/jpeg', quality: 0.7 },
    {
      options: { type: 'jpeg', quality: 0.8 },
      mime: 'image/jpeg',
      quality: 0.8,
    },
    { options: { type: 'webp' }, mime: 'image/webp', quality: 0.7 },
    { options: { type: 'webp', quality: 0 }, mime: 'image/webp', quality: 0 },
    { options: { type: 'webp', quality: 1 }, mime: 'image/webp', quality: 1 },
  ] satisfies {
    options: CompressOptions | undefined;
    mime: string;
    quality: number;
  }[])(
    'encodes $options as $mime at quality $quality',
    ({ options, mime, quality }) => {
      const compressor = createImgCompress(options, false);
      const callback = vi.fn();

      compressor.canvasDataURL('/photo.png', callback);

      expect(images[0].getAttribute('src')).toBe('/photo.png');
      expect(callback).not.toHaveBeenCalled();
      expect(toDataURL).not.toHaveBeenCalled();

      images[0].dispatchEvent(new Event('load'));

      expect(toDataURL).toHaveBeenCalledExactlyOnceWith(mime, quality);
      expect(callback).toHaveBeenCalledExactlyOnceWith(
        `data:${mime};base64,AA==`
      );
      expect(drawImage).toHaveBeenCalledExactlyOnceWith(
        images[0],
        0,
        0,
        400,
        200
      );
    }
  );

  it.each([
    { options: {}, width: 400, height: 200 },
    { options: { width: 100 }, width: 100, height: 50 },
    { options: { height: 80 }, width: 400, height: 80 },
    { options: { width: 100, height: 80 }, width: 100, height: 80 },
    { options: { width: 800 }, width: 800, height: 400 },
  ])('draws $options at $width by $height', ({ options, width, height }) => {
    const compressor = createImgCompress({ ...options, type: 'webp' }, false);

    compressor.canvasDataURL('data:image/png;base64,AA==', vi.fn());
    images[0].dispatchEvent(new Event('load'));

    expect(drawImage).toHaveBeenCalledExactlyOnceWith(
      images[0],
      0,
      0,
      width,
      height
    );
    const canvas = toDataURL.mock.contexts[0] as HTMLCanvasElement;
    expect(canvas.width).toBe(width);
    expect(canvas.height).toBe(height);
  });

  it.each(['Blob', 'File'] as const)(
    'compresses a %s using the configured format',
    async (kind) => {
      const file =
        kind === 'File'
          ? new File(['source'], 'photo.png', { type: 'image/png' })
          : new Blob(['source'], { type: 'image/png' });
      const compressor = createImgCompress(
        { type: 'webp', quality: 0.6 },
        false
      );
      const callback = vi.fn();

      compressor.photoCompress(file, callback);

      await vi.waitFor(() => expect(images).toHaveLength(1));
      expect(images[0].getAttribute('src')).toBe(
        'data:image/png;base64,c291cmNl'
      );
      expect(callback).not.toHaveBeenCalled();
      images[0].dispatchEvent(new Event('load'));

      expect(toDataURL).toHaveBeenCalledExactlyOnceWith('image/webp', 0.6);
      expect(callback).toHaveBeenCalledExactlyOnceWith(
        'data:image/webp;base64,AA=='
      );
      const blob = compressor.convertBase64UrlToBlob(callback.mock.calls[0][0]);
      expect(blob?.type).toBe('image/webp');
      expect(blob?.size).toBe(1);
    }
  );

  it('passes through the actual encoder format when the browser falls back', () => {
    const compressor = createImgCompress({ type: 'webp' }, false);
    const callback = vi.fn();
    toDataURL.mockReturnValue('data:image/png;base64,AA==');

    compressor.canvasDataURL('/photo.png', callback);
    images[0].dispatchEvent(new Event('load'));

    expect(toDataURL).toHaveBeenCalledExactlyOnceWith('image/webp', 0.7);
    expect(callback).toHaveBeenCalledExactlyOnceWith(
      'data:image/png;base64,AA=='
    );
    expect(
      compressor.convertBase64UrlToBlob(callback.mock.calls[0][0])?.type
    ).toBe('image/png');
  });
});
