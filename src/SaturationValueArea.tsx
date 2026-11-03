import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import {
  Canvas,
  Circle,
  LinearGradient,
  RoundedRect,
  vec,
} from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import { hsvToHex } from './utils/color';

interface Props {
  width: number;
  height: number;
  radius?: number;
  h: SharedValue<number>;
  s: SharedValue<number>;
  v: SharedValue<number>;
  dragging: SharedValue<boolean>;
  onSettle: () => void;
  foreground: string;
}

/** Saturation on x, value on y. Drag to move the thumb. */
export function SaturationValueArea({
  width,
  height,
  radius = 12,
  h,
  s,
  v,
  dragging,
  onSettle,
  foreground,
}: Props) {
  const pan = usePanGesture({
    onBegin: (e) => {
      'worklet';
      dragging.value = true;
      s.value = clamp(e.x / width);
      v.value = 1 - clamp(e.y / height);
    },
    onUpdate: (e) => {
      'worklet';
      s.value = clamp(e.x / width);
      v.value = 1 - clamp(e.y / height);
    },
    onFinalize: () => {
      'worklet';
      dragging.value = false;
      onSettle();
    },
  });

  const base = useDerivedValue(() => [
    '#FFFFFF',
    hsvToHex({ h: h.value, s: 1, v: 1, a: 1 }),
  ]);
  const thumbX = useDerivedValue(() => s.value * width);
  const thumbY = useDerivedValue(() => (1 - v.value) * height);
  const thumbColor = useDerivedValue(() =>
    hsvToHex({ h: h.value, s: s.value, v: v.value, a: 1 })
  );

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width, height }}>
        <Canvas style={{ width, height }}>
          <RoundedRect x={0} y={0} width={width} height={height} r={radius}>
            <LinearGradient
              start={vec(0, 0)}
              end={vec(width, 0)}
              colors={base}
            />
          </RoundedRect>
          <RoundedRect x={0} y={0} width={width} height={height} r={radius}>
            <LinearGradient
              start={vec(0, 0)}
              end={vec(0, height)}
              colors={['rgba(0,0,0,0)', '#000000']}
            />
          </RoundedRect>
          <Circle cx={thumbX} cy={thumbY} r={14} color={foreground} />
          <Circle cx={thumbX} cy={thumbY} r={10} color={thumbColor} />
        </Canvas>
      </View>
    </GestureDetector>
  );
}

function clamp(n: number): number {
  'worklet';
  return Math.min(1, Math.max(0, n));
}
