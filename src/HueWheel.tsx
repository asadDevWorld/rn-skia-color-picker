import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import {
  Canvas,
  Circle,
  Group,
  Path,
  Skia,
  SweepGradient,
  vec,
} from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import { hsvToHex } from './utils/color';

interface Props {
  size: number;
  thickness: number;
  h: SharedValue<number>;
  dragging: SharedValue<boolean>;
  onSettle: () => void;
  foreground: string;
}

const HUES = [
  '#FF0000',
  '#FFFF00',
  '#00FF00',
  '#00FFFF',
  '#0000FF',
  '#FF00FF',
  '#FF0000',
];

/** A ring of hue. Drag anywhere on the ring to set the hue; the thumb follows the angle. */
export function HueWheel({
  size,
  thickness,
  h,
  dragging,
  onSettle,
  foreground,
}: Props) {
  const c = size / 2;
  const radius = c - thickness / 2;

  const ring = Skia.PathBuilder.Make().addCircle(c, c, radius).build();

  const pan = usePanGesture({
    onBegin: (e) => {
      'worklet';
      dragging.value = true;
      h.value = angleOf(e.x, e.y, c);
    },
    onUpdate: (e) => {
      'worklet';
      h.value = angleOf(e.x, e.y, c);
    },
    onFinalize: () => {
      'worklet';
      dragging.value = false;
      onSettle();
    },
  });

  const thumbX = useDerivedValue(
    () => c + radius * Math.cos(((h.value - 90) * Math.PI) / 180)
  );
  const thumbY = useDerivedValue(
    () => c + radius * Math.sin(((h.value - 90) * Math.PI) / 180)
  );
  const thumbColor = useDerivedValue(() =>
    hsvToHex({ h: h.value, s: 1, v: 1, a: 1 })
  );

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.abs, { width: size, height: size }]}>
        <Canvas style={{ width: size, height: size }}>
          <Group origin={vec(c, c)} transform={[{ rotate: -Math.PI / 2 }]}>
            <Path path={ring} style="stroke" strokeWidth={thickness}>
              <SweepGradient c={vec(c, c)} colors={HUES} />
            </Path>
          </Group>
          <Circle
            cx={thumbX}
            cy={thumbY}
            r={thickness / 2 + 4}
            color={foreground}
          />
          <Circle
            cx={thumbX}
            cy={thumbY}
            r={thickness / 2}
            color={thumbColor}
          />
        </Canvas>
      </View>
    </GestureDetector>
  );
}

function angleOf(x: number, y: number, c: number): number {
  'worklet';
  const deg = (Math.atan2(y - c, x - c) * 180) / Math.PI + 90;
  return ((deg % 360) + 360) % 360;
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
});
