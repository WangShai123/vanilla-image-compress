# vanilla-image-compress

[中文文档](./README_ZH.md)

A small, dependency-free browser library that reads JPEG, PNG, WebP, GIF, and
other image formats the browser can decode. It uses Canvas to resize images and
encode them as JPEG or WebP data URLs. Accepts image URLs, data URLs, `Blob`
objects, and `File` objects. Includes TypeScript declarations and optional singleton reuse.

## Installation

### npm

```sh
npm install vanilla-image-compress
```

### CDN (UMD)

Load the UMD bundle directly from unpkg without installing the package:

```html
<script src="https://unpkg.com/vanilla-image-compress@1.0.0/dist/index.umd.js"></script>
<script>
  const compressor = vanillaImageCompress.createImgCompress(
    { quality: 0.8, width: 800 },
    false
  );
</script>
```

The global `vanillaImageCompress` exposes `createImgCompress`,
`getImgCompressInstance`, `resetImgCompressInstance`, and `default` (the factory).

## Quick Start

The following example uses npm imports. For CDN usage, replace the `import` line
with `const { createImgCompress } = vanillaImageCompress;` after loading the UMD
script above. Instance methods are the same for both installation methods.

Given a file input and an image preview:

```html
<input id="photo" type="file" accept="image/*" />
<img id="preview" alt="Compressed preview" />
```

```js
import createImgCompress from 'vanilla-image-compress';

const compressor = createImgCompress({ quality: 0.8, width: 800 }, false);
const input = document.querySelector('#photo');
const preview = document.querySelector('#preview');

input.addEventListener('change', () => {
  const file = input.files?.[0];
  if (!file) return;

  compressor.photoCompress(file, (dataUrl) => {
    preview.src = dataUrl;

    const blob = compressor.convertBase64UrlToBlob(dataUrl);
    if (!blob) return;

    const formData = new FormData();
    const extension = blob.type.split('/')[1];
    formData.append('image', blob, `photo.${extension}`);
    // Send formData to your upload endpoint.
  });
});
```

Compress an image URL or an existing data URL:

```js
compressor.canvasDataURL('/images/photo.jpg', (dataUrl) => {
  preview.src = dataUrl;
});
```

The URL must be loadable by the browser and usable in Canvas. A raw base64 payload
without a `data:image/...;base64,` prefix is not an image URL.

## Options

| Option    | Type               | Default                              | Behavior                                       |
| --------- | ------------------ | ------------------------------------ | ---------------------------------------------- |
| `type`    | `'jpeg' \| 'webp'` | `'webp'`                             | Output image format.                           |
| `quality` | `number`           | `0.7`                                | JPEG or WebP encoder quality, from `0` to `1`. |
| `width`   | `number`           | Original width                       | Output width in pixels.                        |
| `height`  | `number`           | Output width / original aspect ratio | Output height in pixels.                       |

With no dimensions, the original dimensions are kept. Setting only `width`
preserves the aspect ratio. Setting only `height` keeps the original width, so it
can distort the image. Setting both dimensions uses them directly, even when that
changes the aspect ratio. Larger dimensions can upscale the image; they are not
maximum bounds. Canvas converts dimensions to its integer pixel dimensions.

Options are not validated or clamped by this library. Use positive dimensions and
a quality between `0` and `1`. The browser controls image encoding; a smaller output
file size is not guaranteed.

To output JPEG:

```js
const compressor = createImgCompress(
  { type: 'jpeg', quality: 0.8, width: 800 },
  false
);
```

Both `canvasDataURL` and `photoCompress` use the configured format. When uploading,
match the filename extension to the actual `blob.type`.

## API

```ts
import createImgCompress, {
  getImgCompressInstance,
  resetImgCompressInstance,
} from 'vanilla-image-compress';
import type {
  CompressOptions,
  ImgCompressInstance,
} from 'vanilla-image-compress';
```

`createImgCompress` is also available as a named export.

### `createImgCompress(options?, singleton = true)`

Returns an `ImgCompressInstance`. By default, calls share a cached singleton and
only the options used to create that singleton take effect. Pass `false` as the
second argument for an independent instance with its own configuration. Creating
an independent instance does not replace the singleton.

```js
const shared = createImgCompress({ quality: 0.8 });
const same = getImgCompressInstance({ quality: 0.3 });
// same === shared; the quality remains 0.8.

const independent = createImgCompress({ quality: 0.6, width: 600 }, false);

resetImgCompressInstance();
const replacement = getImgCompressInstance({ quality: 0.9 });
```

### `getImgCompressInstance(options?)`

Returns the singleton, creating it if necessary. Options only apply when creating
it. It shares the same cache as `createImgCompress` in singleton mode.

### `resetImgCompressInstance()`

Clears the cached singleton. The next singleton request creates a new instance.
Existing references and in-progress operations remain usable; reset does not
cancel work or modify existing configurations.

### Instance Methods

| Method                                                            | Return value        | Behavior                                                                                                                               |
| ----------------------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `canvasDataURL(path: string, callback: (base64: string) => void)` | `void`              | Loads an image URL or data URL, draws it at the configured dimensions, and passes a data URL in the configured format to the callback. |
| `photoCompress(file: Blob, callback: (base64: string) => void)`   | `void`              | Reads a `Blob` or `File` with `FileReader`, then compresses it through `canvasDataURL`.                                                |
| `convertBase64UrlToBlob(urlData: string)`                         | `Blob \| undefined` | Synchronously decodes a base64 data URL into a `Blob`, preserving the MIME type from its header.                                       |

Call methods on the instance, for example `compressor.photoCompress(...)`.
`photoCompress` uses `this.canvasDataURL`, so it must retain its instance receiver.
The conversion helper is an instance method, not a standalone package export.
It returns `undefined` when the header has no matching MIME declaration; malformed
base64 can throw an exception from `atob`.

## Requirements and Limitations

- Compression requires a browser with `Image`, `FileReader`, Canvas 2D, `Blob`,
  and `atob`. Run compression on the client, not during server rendering or in a
  plain Node.js process. Builds target ES2022.
- Output supports JPEG and WebP, with WebP as the default. WebP preserves
  transparency; JPEG does not. Animation and original file metadata are not
  preserved. Input formats depend on the browser's image decoder.
- WebP output requires browser encoding support. If unsupported, Canvas falls
  back to PNG; the data URL header and `blob.type` indicate the actual format.
- Prefer same-origin URLs, data URLs, or local files. The image loader does not
  set `crossOrigin`; remote images can taint the canvas and make export fail.
- Callbacks run on successful completion. There is no error callback, Promise,
  cancellation, or progress API. Image/read failures may leave the callback
  uncalled, and Canvas operations can throw.
- Large images and data URLs consume memory, and Canvas processing runs on the
  main thread. There is no worker, batch queue, target-file-size control, or
  automatic retry.
