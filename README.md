# @koding-net/svg-to-lottie

> Wrap an SVG file as a Lottie JSON animation — **browser only, no server required**

[![npm](https://img.shields.io/npm/v/@koding-net/svg-to-lottie)](https://www.npmjs.com/package/@koding-net/svg-to-lottie)
[![license](https://img.shields.io/npm/l/@koding-net/svg-to-lottie)](LICENSE)

Convert any SVG into a Lottie-compatible JSON file instantly in the browser. The SVG is embedded as a base64 image layer — full transparency preserved, works with every Lottie player. Try it live at [iconking.net/tools/svg-to-lottie](https://iconking.net/tools/svg-to-lottie).

---

## Install

```bash
npm install @koding-net/svg-to-lottie
# or
pnpm add @koding-net/svg-to-lottie
```

No peer dependencies — zero runtime dependencies.

---

## Usage

### From a fetched SVG

```ts
import { wrapSvgAsLottie, downloadLottie } from '@koding-net/svg-to-lottie';

const svgText = await fetch('/icon.svg').then(r => r.text());
const lottieJson = wrapSvgAsLottie(svgText);

// Use it directly
console.log(lottieJson); // { v: '5.5.7', fr: 30, ip: 0, op: 60, ... }

// Or download it
downloadLottie(lottieJson, 'icon.json');
```

### From a file input

```ts
import { readSvgFile, wrapSvgAsLottie, downloadLottie } from '@koding-net/svg-to-lottie';

const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
input.addEventListener('change', async () => {
  const file = input.files?.[0];
  if (!file) return;

  const svgText = await readSvgFile(file);
  const lottieJson = wrapSvgAsLottie(svgText, {
    name: file.name.replace('.svg', ''),
    fps: 30,
    durationFrames: 60,
  });
  downloadLottie(lottieJson, file.name.replace('.svg', '.json'));
});
```

### With custom dimensions

```ts
const lottieJson = wrapSvgAsLottie(svgText, {
  width: 800,
  height: 600,
  fps: 60,
  durationFrames: 120, // 2 seconds at 60fps
  name: 'My Animation',
});
```

---

## API

### `wrapSvgAsLottie(svgText, options?): LottieJson`

Converts an SVG string into a Lottie JSON object.

| Option | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | `"SVG Animation"` | Animation name shown in editors |
| `width` | `number` | parsed from SVG or `512` | Composition width in px |
| `height` | `number` | parsed from SVG or `512` | Composition height in px |
| `fps` | `number` | `30` | Frame rate |
| `durationFrames` | `number` | `60` | Total frames (60 = 2 seconds at 30fps) |

Returns a plain Lottie JSON object (Lottie spec 5.5.7).

### `readSvgFile(file): Promise<string>`

Reads a browser `File` object as UTF-8 text and validates it looks like an SVG.

### `parseSvgDimensions(svgText): { width: number; height: number }`

Extracts width/height from SVG `width`/`height` attributes or `viewBox`. Falls back to `512×512`.

### `downloadLottie(lottieJson, filename?): void`

Triggers a browser download of the Lottie JSON. `filename` defaults to `"animation.json"`.

---

## Output format

The generated JSON follows the [Lottie 5.5.7 spec](https://lottiefiles.github.io/lottie-docs/) and is compatible with:

- [lottie-web](https://github.com/airbnb/lottie-web) (`lottie.loadAnimation(...)`)
- [@lottiefiles/lottie-player](https://github.com/LottieFiles/lottie-player) (`<lottie-player>`)
- [@dotlottie/react](https://github.com/dotlottie/dotlottie-web)
- [lottie-ios](https://github.com/airbnb/lottie-ios)
- [lottie-android](https://github.com/airbnb/lottie-android)

### Important notes

- The output is a **static animation** — your SVG is a single image layer that displays identically across all frames.
- To add motion, open the output in a Lottie editor (e.g., [IconKing Lottie Editor](https://iconking.net/tools/lottie-editor) or Adobe After Effects with Bodymovin).
- The SVG is embedded as a base64 `data:image/svg+xml` URI — it never leaves the browser.
- For **native Lottie vector shape layers** (editable paths, not an image), use the Bodymovin After Effects plugin or LottieFiles' SVG importer.

---

## License

MIT © [KodeKing](https://github.com/Koding-net)

---

## Related packages

| Package | Description |
|---|---|
| [@koding-net/lottie-to-svg](https://github.com/Koding-net/lottie-to-svg) | Extract SVG frames from a Lottie animation |
| [@koding-net/lottie-to-dotlottie](https://github.com/Koding-net/lottie-to-dotlottie) | Convert Lottie JSON to .lottie binary format |
| [@koding-net/lottie-to-gif](https://github.com/Koding-net/lottie-to-gif) | Render Lottie to animated GIF (Node.js) |
| [@koding-net/lottie-to-mp4](https://github.com/Koding-net/lottie-to-mp4) | Render Lottie to MP4 video (Node.js) |

See all tools at [github.com/Koding-net/lottie-tools](https://github.com/Koding-net/lottie-tools).
