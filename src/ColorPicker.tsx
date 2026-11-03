import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  runOnJS,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { HexField } from './HexField';
import { HueWheel } from './HueWheel';
import { LiveHexLabel } from './LiveHexLabel';
import { SaturationValueArea } from './SaturationValueArea';
import { ChannelSlider } from './Slider';
import { Swatches } from './Swatches';
import type { ColorPickerProps } from './types';
import { useColorState } from './useColorState';
import { hexToHsv, hsvToHex } from './utils/color';

const RING = 26;
const GAP = 16;
const HUES = [
  '#FF0000',
  '#FFFF00',
  '#00FF00',
  '#00FFFF',
  '#0000FF',
  '#FF00FF',
  '#FF0000',
];

export function ColorPicker({
  value,
  defaultValue = '#6C8CFF',
  onChange,
  onChangeEnd,
  layout = 'wheel',
  size = 280,
  showAlpha = true,
  showHex = true,
  swatches,
  haptics,
  foreground = '#FFFFFF',
  accessibilityLabel,
}: ColorPickerProps) {
  const { h, s, v, a, hex, dragging, set, settle } = useColorState({
    value,
    defaultValue,
    onChange,
    onChangeEnd,
    haptics,
  });

  // The hex field is a React text input, so it needs React state. Update it when the colour
  // changes outside a drag, and once when a drag settles, never per frame.
  const [hexText, setHexText] = useState(hex.value);
  useAnimatedReaction(
    () => hex.value,
    (current, previous) => {
      if (current !== previous && !dragging.value) {
        runOnJS(setHexText)(current);
      }
    }
  );
  const settleAndSync = useCallback(() => {
    'worklet';
    settle();
    runOnJS(setHexText)(hex.value);
  }, [settle, hex]);

  const pick = useCallback(
    (next: string) => {
      const parsed = hexToHsv(next);
      if (parsed) {
        set(parsed);
      }
    },
    [set]
  );

  const alphaColors = useDerivedValue(() => {
    const base = hsvToHex({ h: h.value, s: s.value, v: v.value, a: 1 });
    return [`${base}00`, base];
  });
  const thumbColor = useDerivedValue(() =>
    hsvToHex({ h: h.value, s: s.value, v: v.value, a: 1 })
  );

  const inner = size - 2 * RING - GAP * 2;
  const square = layout === 'wheel' ? Math.floor(inner / Math.SQRT2) : size;
  const squareOffset = (size - square) / 2;

  return (
    <View
      style={{ width: size }}
      accessible
      accessibilityLabel={accessibilityLabel ?? 'Colour picker'}
    >
      {layout === 'wheel' ? (
        <View style={{ width: size, height: size }}>
          <HueWheel
            size={size}
            thickness={RING}
            h={h}
            dragging={dragging}
            onSettle={settleAndSync}
            foreground={foreground}
          />
          <View style={[styles.abs, { left: squareOffset, top: squareOffset }]}>
            <SaturationValueArea
              width={square}
              height={square}
              h={h}
              s={s}
              v={v}
              dragging={dragging}
              onSettle={settleAndSync}
              foreground={foreground}
            />
          </View>
        </View>
      ) : (
        <View style={styles.column}>
          <SaturationValueArea
            width={size}
            height={Math.round(size * 0.62)}
            h={h}
            s={s}
            v={v}
            dragging={dragging}
            onSettle={settleAndSync}
            foreground={foreground}
          />
          <HueBar
            width={size}
            h={h}
            dragging={dragging}
            onSettle={settleAndSync}
            foreground={foreground}
          />
        </View>
      )}
      {showAlpha ? (
        <View style={styles.rowGap}>
          <ChannelSlider
            width={size}
            value={a}
            colors={alphaColors}
            checkerboard
            dragging={dragging}
            onSettle={settleAndSync}
            foreground={foreground}
            thumbColor={thumbColor}
          />
        </View>
      ) : null}
      {showHex ? (
        <View style={[styles.hexRow, styles.rowGap]}>
          <HexField value={hexText} onSubmit={pick} foreground={foreground} />
          <LiveHexLabel hex={hex} color={foreground} />
        </View>
      ) : null}
      {swatches && swatches.length > 0 ? (
        <View style={styles.rowGap}>
          <Swatches colors={swatches} onPick={pick} selected={hex.value} />
        </View>
      ) : null}
    </View>
  );
}

/** A horizontal hue slider: maps the 0..1 slider value to degrees and back. */
function HueBar({
  width,
  h,
  dragging,
  onSettle,
  foreground,
}: {
  width: number;
  h: SharedValue<number>;
  dragging: SharedValue<boolean>;
  onSettle: () => void;
  foreground: string;
}) {
  const local = useSharedValue(h.value / 360);
  useAnimatedReaction(
    () => local.value,
    (current) => {
      if (dragging.value && Math.abs(h.value - current * 360) > 1e-6) {
        h.value = current * 360;
      }
    }
  );
  useAnimatedReaction(
    () => h.value,
    (current) => {
      if (!dragging.value && Math.abs(local.value * 360 - current) > 1e-6) {
        local.value = current / 360;
      }
    }
  );
  const colors = useDerivedValue(() => HUES);
  const thumb = useDerivedValue(() =>
    hsvToHex({ h: h.value, s: 1, v: 1, a: 1 })
  );
  return (
    <ChannelSlider
      width={width}
      value={local}
      colors={colors}
      dragging={dragging}
      onSettle={onSettle}
      foreground={foreground}
      thumbColor={thumb}
    />
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  column: { gap: 12 },
  rowGap: { marginTop: 12 },
  hexRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
