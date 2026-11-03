import { useCallback, useEffect, useRef } from 'react';
import {
  runOnJS,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import type { HapticsCallback } from './types';
import { hexToHsv, hsvToHex, type HSV } from './utils/color';

export interface ColorShared {
  h: SharedValue<number>;
  s: SharedValue<number>;
  v: SharedValue<number>;
  a: SharedValue<number>;
  hex: SharedValue<string>;
  dragging: SharedValue<boolean>;
  /** Set every channel from JS, for a swatch or a typed hex. */
  set: (hsv: HSV, end?: boolean) => void;
  /** Call from a worklet on release. */
  settle: () => void;
}

interface Options {
  value?: string;
  defaultValue: string;
  onChange?: (hex: string) => void;
  onChangeEnd?: (hex: string) => void;
  haptics?: HapticsCallback;
}

/** Holds hue, saturation, value and alpha on the UI thread and reports hex changes. */
export function useColorState({
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  haptics,
}: Options): ColorShared {
  const initial = hexToHsv(value ?? defaultValue) ?? { h: 0, s: 0, v: 1, a: 1 };
  const h = useSharedValue(initial.h);
  const s = useSharedValue(initial.s);
  const v = useSharedValue(initial.v);
  const a = useSharedValue(initial.a);
  const dragging = useSharedValue(false);
  const hex = useDerivedValue(() =>
    hsvToHex({ h: h.value, s: s.value, v: v.value, a: a.value })
  );

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onChangeEndRef = useRef(onChangeEnd);
  onChangeEndRef.current = onChangeEnd;
  const hapticsRef = useRef(haptics);
  hapticsRef.current = haptics;

  const notifyChange = useCallback(
    (next: string) => onChangeRef.current?.(next),
    []
  );
  const notifyEnd = useCallback((next: string) => {
    onChangeEndRef.current?.(next);
    hapticsRef.current?.('settle');
  }, []);

  useAnimatedReaction(
    () => hex.value,
    (current, previous) => {
      if (previous !== null && current !== previous && dragging.value) {
        runOnJS(notifyChange)(current);
      }
    }
  );

  useEffect(() => {
    if (value === undefined || dragging.value) {
      return;
    }
    const parsed = hexToHsv(value);
    if (parsed && hsvToHex(parsed) !== hex.value) {
      // Keep the hue when the new colour is grey, so the ring thumb does not jump.
      h.value = parsed.s === 0 ? h.value : parsed.h;
      s.value = parsed.s;
      v.value = parsed.v;
      a.value = parsed.a;
    }
  }, [value, h, s, v, a, hex, dragging]);

  const set = useCallback(
    (next: HSV, end = true) => {
      h.value = next.s === 0 ? h.value : next.h;
      s.value = next.s;
      v.value = next.v;
      a.value = next.a;
      const out = hsvToHex(next);
      onChangeRef.current?.(out);
      if (end) {
        onChangeEndRef.current?.(out);
        hapticsRef.current?.('tick');
      }
    },
    [h, s, v, a]
  );

  const settle = useCallback(() => {
    'worklet';
    runOnJS(notifyEnd)(hex.value);
  }, [hex, notifyEnd]);

  return { h, s, v, a, hex, dragging, set, settle };
}
