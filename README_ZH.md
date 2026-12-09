# vanilla-image-compress

[English](./README.md)

一个无运行时依赖的轻量浏览器图片压缩库，读取 JPEG、PNG、WebP、GIF 等浏览器能解码的图片，使用 Canvas 调整图片尺寸并编码为
JPEG 或 WebP 数据 URL。支持图片 URL、数据 URL、`Blob` 和 `File`，提供 TypeScript
类型声明和可选的单例复用。

## 安装

### npm

```sh
npm install vanilla-image-compress
```

### CDN（UMD）

无需安装包，可直接通过 unpkg 加载 UMD 构建：

```html
<script src="https://unpkg.com/vanilla-image-compress@1.0.0/dist/index.umd.js"></script>
<script>
  const compressor = vanillaImageCompress.createImgCompress(
    { quality: 0.8, width: 800 },
    false
  );
</script>
```

全局对象 `vanillaImageCompress` 提供 `createImgCompress`、
`getImgCompressInstance`、`resetImgCompressInstance` 和 `default`（工厂函数）。

## 快速开始

以下示例使用 npm 导入。使用 CDN 时，先加载上面的 UMD 脚本，再将 `import` 行替换为
`const { createImgCompress } = vanillaImageCompress;`。两种安装方式的实例方法相同。

准备文件选择框和图片预览元素：

```html
<input id="photo" type="file" accept="image/*" />
<img id="preview" alt="压缩预览" />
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
    // 将 formData 发送到你的上传接口。
  });
});
```

压缩图片 URL 或已有的数据 URL：

```js
compressor.canvasDataURL('/images/photo.jpg', (dataUrl) => {
  preview.src = dataUrl;
});
```

URL 必须能被浏览器加载并用于 Canvas。不带 `data:image/...;base64,` 前缀的纯
base64 内容不是图片 URL。

## 配置项

| 配置项    | 类型               | 默认值                | 行为                                   |
| --------- | ------------------ | --------------------- | -------------------------------------- |
| `type`    | `'jpeg' \| 'webp'` | `'webp'`              | 输出图片格式。                         |
| `quality` | `number`           | `0.7`                 | JPEG 或 WebP 编码质量，取 `0` 到 `1`。 |
| `width`   | `number`           | 原图宽度              | 输出宽度，单位为像素。                 |
| `height`  | `number`           | 输出宽度 / 原图宽高比 | 输出高度，单位为像素。                 |

不设置尺寸时保留原图尺寸。只设置 `width` 时保持宽高比。只设置 `height` 时仍保留
原图宽度，因此可能导致变形。同时设置宽高时直接使用指定值，即使改变了宽高比。
尺寸大于原图时可以放大图片，这些配置不是最大尺寸限制。Canvas 会将尺寸转换为其
整数像素尺寸。

库本身不校验或限制配置值。请使用正数尺寸和 `0` 到 `1` 之间的质量值。
图片编码由浏览器实现，不保证输出文件一定更小。

输出 JPEG：

```js
const compressor = createImgCompress(
  { type: 'jpeg', quality: 0.8, width: 800 },
  false
);
```

`canvasDataURL` 和 `photoCompress` 均使用配置的格式。上传时，文件扩展名应与实际的
`blob.type` 一致。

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

`createImgCompress` 同时支持具名导入。

### `createImgCompress(options?, singleton = true)`

返回 `ImgCompressInstance`。默认复用缓存的单例，只有创建该单例时传入的配置生效。
第二个参数传 `false` 可创建使用独立配置的新实例。创建独立实例不会替换单例。

```js
const shared = createImgCompress({ quality: 0.8 });
const same = getImgCompressInstance({ quality: 0.3 });
// same === shared；质量仍为 0.8。

const independent = createImgCompress({ quality: 0.6, width: 600 }, false);

resetImgCompressInstance();
const replacement = getImgCompressInstance({ quality: 0.9 });
```

### `getImgCompressInstance(options?)`

获取单例，不存在时创建。配置仅在创建时生效。
它与单例模式的 `createImgCompress` 共用缓存。

### `resetImgCompressInstance()`

清除单例缓存，下次获取单例时创建新实例。已有引用和进行中的操作仍可使用；
重置不会取消任务，也不会修改已有实例的配置。

### 实例方法

| 方法                                                              | 返回值              | 行为                                                                        |
| ----------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------- |
| `canvasDataURL(path: string, callback: (base64: string) => void)` | `void`              | 加载图片 URL 或数据 URL，按配置尺寸绘制，并通过回调返回指定格式的数据 URL。 |
| `photoCompress(file: Blob, callback: (base64: string) => void)`   | `void`              | 使用 `FileReader` 读取 `Blob` 或 `File`，再通过 `canvasDataURL` 压缩。      |
| `convertBase64UrlToBlob(urlData: string)`                         | `Blob \| undefined` | 同步将 base64 数据 URL 解码为 `Blob`，保留头部声明的 MIME 类型。            |

请通过实例调用方法，例如 `compressor.photoCompress(...)`。
`photoCompress` 使用 `this.canvasDataURL`，调用时必须保留实例上下文。
转换方法是实例方法，不是包的独立导出。头部不包含匹配的 MIME 声明时返回
`undefined`；base64 格式错误时，`atob` 可能抛出异常。

## 环境要求与限制

- 压缩需要浏览器提供 `Image`、`FileReader`、Canvas 2D、`Blob` 和 `atob`。
  请在客户端执行压缩，不要在服务端渲染期间或纯 Node.js 进程中执行。
  构建目标为 ES2022。
- 支持 JPEG 和 WebP 输出，默认使用 WebP。WebP 可保留透明度，JPEG 不保留透明度。
  不保留动画和原文件元数据。输入格式的支持取决于浏览器的图片解码器。
- WebP 输出需要浏览器支持对应编码。不支持时 Canvas 会回退为 PNG，实际格式以
  数据 URL 头部和 `blob.type` 为准。
- 优先使用同源 URL、数据 URL 或本地文件。图片加载器未设置 `crossOrigin`，
  远程图片可能污染画布，导致导出失败。
- 回调仅在成功完成时调用。当前没有错误回调、Promise、取消或进度 API。
  图片加载或文件读取失败时可能不调用回调，Canvas 操作也可能抛出异常。
- 大图和数据 URL 会占用内存，Canvas 处理在主线程执行。
  当前没有 Worker、批量队列、目标文件大小控制或自动重试功能。
