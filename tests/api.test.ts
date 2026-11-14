import { afterEach, describe, expect, it } from 'vite-plus/test';
import createImgCompress, {
  createImgCompress as namedCreateImgCompress,
  getImgCompressInstance,
  resetImgCompressInstance,
} from '../src';

afterEach(() => {
  resetImgCompressInstance();
});

describe('public factories', () => {
  it('exports the same factory as default and by name', () => {
    expect(createImgCompress).toBe(namedCreateImgCompress);
  });

  it('shares the singleton between both factories', () => {
    const first = createImgCompress({ type: 'webp' });

    expect(createImgCompress({ type: 'jpeg' })).toBe(first);
    expect(getImgCompressInstance()).toBe(first);
  });

  it('can create the singleton through getImgCompressInstance', () => {
    const first = getImgCompressInstance({ type: 'webp' });

    expect(createImgCompress()).toBe(first);
  });

  it('creates independent instances without replacing the singleton', () => {
    const shared = getImgCompressInstance({ type: 'jpeg' });
    const independent = createImgCompress({ type: 'webp' }, false);

    expect(independent).not.toBe(shared);
    expect(createImgCompress({ type: 'webp' }, false)).not.toBe(independent);
    expect(getImgCompressInstance()).toBe(shared);
  });

  it('creates a fresh singleton after reset and keeps existing instances usable', () => {
    const previous = createImgCompress({ type: 'jpeg' });
    resetImgCompressInstance();
    const replacement = createImgCompress({ type: 'webp' });

    expect(replacement).not.toBe(previous);
    expect(getImgCompressInstance()).toBe(replacement);
    expect(
      previous.convertBase64UrlToBlob('data:image/jpeg;base64,AA==')?.type
    ).toBe('image/jpeg');
  });
});
