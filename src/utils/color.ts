export interface HSV {
  /** 0 to 360 */
  h: number;
  /** 0 to 1 */
  s: number;
  /** 0 to 1 */
  v: number;
  /** 0 to 1 */
  a: number;
}

export interface RGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

function clamp01(n: number): number {
  'worklet';
  return Math.min(1, Math.max(0, n));
}

export function hsvToRgba({ h, s, v, a }: HSV): RGBA {
  'worklet';
  const c = v * s;
  const hh = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 1) {
    r = c;
    g = x;
  } else if (hh < 2) {
    r = x;
    g = c;
  } else if (hh < 3) {
    g = c;
    b = x;
  } else if (hh < 4) {
    g = x;
    b = c;
  } else if (hh < 5) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const m = v - c;
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
    a: clamp01(a),
  };
}

export function rgbaToHsv({ r, g, b, a }: RGBA): HSV {
  'worklet';
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rr) {
      h = 60 * (((gg - bb) / d) % 6);
    } else if (max === gg) {
      h = 60 * ((bb - rr) / d + 2);
    } else {
      h = 60 * ((rr - gg) / d + 4);
    }
  }
  if (h < 0) {
    h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max, a: clamp01(a) };
}

function hex2(n: number): string {
  'worklet';
  const s = Math.round(n).toString(16);
  return s.length === 1 ? `0${s}` : s;
}

/** Upper-case #RRGGBB, or #RRGGBBAA when alpha is below 1. */
export function rgbaToHex({ r, g, b, a }: RGBA): string {
  'worklet';
  const base = `#${hex2(r)}${hex2(g)}${hex2(b)}`.toUpperCase();
  return a >= 1 ? base : `${base}${hex2(a * 255).toUpperCase()}`;
}

export function hsvToHex(hsv: HSV): string {
  'worklet';
  return rgbaToHex(hsvToRgba(hsv));
}

/** Parses #RGB, #RGBA, #RRGGBB, #RRGGBBAA, with or without the hash. Returns null when invalid. */
export function hexToRgba(input: string): RGBA | null {
  'worklet';
  const hex = input.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3,8}$/.test(hex) || hex.length === 5 || hex.length === 7) {
    return null;
  }
  const full =
    hex.length <= 4
      ? hex
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : hex;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const a = full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, a };
}

export function hexToHsv(input: string): HSV | null {
  'worklet';
  const rgba = hexToRgba(input);
  return rgba ? rgbaToHsv(rgba) : null;
}

export function rgbaToCss({ r, g, b, a }: RGBA): string {
  'worklet';
  return `rgba(${r},${g},${b},${a})`;
}
