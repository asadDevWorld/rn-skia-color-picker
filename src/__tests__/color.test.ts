import { describe, expect, it } from '@jest/globals';
import {
  hexToHsv,
  hexToRgba,
  hsvToHex,
  hsvToRgba,
  rgbaToHex,
  rgbaToHsv,
} from '../utils/color';

describe('colour conversions', () => {
  it('round-trips hex through hsv', () => {
    for (const hex of [
      '#FF0000',
      '#00FF00',
      '#0000FF',
      '#6C8CFF',
      '#123456',
      '#FFFFFF',
      '#000000',
    ]) {
      const hsv = hexToHsv(hex);
      expect(hsv).not.toBeNull();
      expect(hsvToHex(hsv!)).toBe(hex);
    }
  });

  it('parses short, long and alpha hex, with or without the hash', () => {
    expect(hexToRgba('#F80')).toEqual({ r: 255, g: 136, b: 0, a: 1 });
    expect(hexToRgba('6C8CFF')).toEqual({ r: 108, g: 140, b: 255, a: 1 });
    expect(hexToRgba('#6C8CFF80')?.a).toBeCloseTo(0.502, 2);
    expect(hexToRgba('#12345')).toBeNull();
    expect(hexToRgba('zzz')).toBeNull();
  });

  it('writes alpha only when it is below 1', () => {
    expect(rgbaToHex({ r: 108, g: 140, b: 255, a: 1 })).toBe('#6C8CFF');
    expect(rgbaToHex({ r: 108, g: 140, b: 255, a: 0.5 })).toBe('#6C8CFF80');
  });

  it('computes hue, saturation and value', () => {
    expect(rgbaToHsv({ r: 255, g: 0, b: 0, a: 1 })).toMatchObject({
      h: 0,
      s: 1,
      v: 1,
    });
    expect(rgbaToHsv({ r: 0, g: 255, b: 0, a: 1 }).h).toBe(120);
    expect(rgbaToHsv({ r: 0, g: 0, b: 255, a: 1 }).h).toBe(240);
    expect(hsvToRgba({ h: 300, s: 1, v: 1, a: 1 })).toEqual({
      r: 255,
      g: 0,
      b: 255,
      a: 1,
    });
  });
});
