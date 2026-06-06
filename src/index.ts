/**
 * @koding-net/svg-to-lottie
 *
 * Wrap an SVG file as a Lottie JSON animation.
 * Runs entirely in the browser — no server required.
 *
 * The SVG is embedded as a base64 image layer inside a standard Lottie JSON
 * structure. The result is a static, single-image animation that any Lottie
 * player can display. To add motion, open the output in a Lottie editor.
 */

export interface LottieJson {
  v: string;
  fr: number;
  ip: number;
  op: number;
  w: number;
  h: number;
  nm: string;
  ddd: number;
  assets: unknown[];
  layers: unknown[];
  markers: unknown[];
}

export interface WrapOptions {
  /** Animation name shown in editors (default: "SVG Animation") */
  name?: string;
  /** Width of the Lottie composition in px (default: parsed from SVG or 512) */
  width?: number;
  /** Height of the Lottie composition in px (default: parsed from SVG or 512) */
  height?: number;
  /** Frame rate (default: 30) */
  fps?: number;
  /** Duration in frames (default: 60 = 2 seconds at 30fps) */
  durationFrames?: number;
}

/**
 * Parse width and height from an SVG string.
 * Tries `width`/`height` attributes first, falls back to `viewBox`.
 */
export function parseSvgDimensions(svgText: string): { width: number; height: number } {
  const wMatch = svgText.match(/\bwidth="([0-9.]+)"/);
  const hMatch = svgText.match(/\bheight="([0-9.]+)"/);
  if (wMatch && hMatch) {
    const w = parseFloat(wMatch[1]);
    const h = parseFloat(hMatch[1]);
    if (w > 0 && h > 0) return { width: Math.round(w), height: Math.round(h) };
  }

  const vbMatch = svgText.match(/viewBox="([^"]+)"/);
  if (vbMatch) {
    const parts = vbMatch[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { width: Math.round(parts[2]), height: Math.round(parts[3]) };
    }
  }

  return { width: 512, height: 512 };
}

/**
 * Wrap an SVG string as a Lottie JSON object.
 *
 * The SVG is embedded as a base64 data URI inside a Lottie image asset layer.
 * Transparency is fully preserved. The resulting JSON follows the Lottie 5.5.7
 * spec and is compatible with lottie-web, @lottiefiles/lottie-player,
 * @dotlottie/react, lottie-ios, and lottie-android.
 *
 * @example
 * ```ts
 * import { wrapSvgAsLottie, downloadLottie } from '@koding-net/svg-to-lottie';
 *
 * const svgText = await fetch('/icon.svg').then(r => r.text());
 * const lottieJson = wrapSvgAsLottie(svgText);
 * downloadLottie(lottieJson, 'icon.json');
 * ```
 */
export function wrapSvgAsLottie(svgText: string, options: WrapOptions = {}): LottieJson {
  const dims = parseSvgDimensions(svgText);
  const width  = options.width  ?? dims.width;
  const height = options.height ?? dims.height;
  const fps    = options.fps    ?? 30;
  const op     = options.durationFrames ?? 60;
  const name   = options.name   ?? 'SVG Animation';

  // Encode SVG as base64 data URI
  const b64     = btoa(unescape(encodeURIComponent(svgText)));
  const dataUri = `data:image/svg+xml;base64,${b64}`;

  return {
    v: '5.5.7',
    fr: fps,
    ip: 0,
    op,
    w: width,
    h: height,
    nm: name,
    ddd: 0,
    assets: [
      {
        id: 'image_0',
        w: width,
        h: height,
        u: '',
        p: dataUri,
        e: 1,
      },
    ],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 2, // image layer
        nm: 'SVG',
        refId: 'image_0',
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 0, k: 0 },
          p: { a: 0, k: [width / 2, height / 2, 0] },
          a: { a: 0, k: [width / 2, height / 2, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        ao: 0,
        ip: 0,
        op,
        st: 0,
        bm: 0,
      },
    ],
    markers: [],
  };
}

/**
 * Trigger a browser download of a Lottie JSON object.
 */
export function downloadLottie(lottieJson: LottieJson, filename = 'animation.json'): void {
  const blob = new Blob([JSON.stringify(lottieJson, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/**
 * Read an SVG File object and return its text content.
 * Validates that the file is a valid SVG before resolving.
 */
export function readSvgFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.name.toLowerCase().endsWith('.svg')) {
      reject(new Error('File must have a .svg extension.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = (e.target?.result as string) ?? '';
      if (!text.includes('<svg')) {
        reject(new Error('File does not appear to be a valid SVG.'));
        return;
      }
      resolve(text);
    };
    reader.onerror = () => reject(new Error('Failed to read the file.'));
    reader.readAsText(file);
  });
}
