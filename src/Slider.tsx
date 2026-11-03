import { useMemo } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Rect,
  RoundedRect,
  vec,
} from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

interface Props {
  width: number;
  height?: number;
  value: SharedValue<number>;
  /** Worklet returning the gradient stops for the current state. */
  colors: SharedValue<string[]>;
  /** Draw a checkerboard under the gradient, for alpha. */
  checkerboard?: boolean;
  dragging: SharedValue<boolean>;
  onSettle: () => void;
  foreground: string;
  thumbColor: SharedValue<string>;
}

/** Horizontal slider for one 0 to 1 channel, used for alpha and the bar-layout hue. */
export function ChannelSlider({
  width,
  height = 24,
  value,
  colors,
  checkerboard = false,
  dragging,
  onSettle,
  foreground,
  thumbColor,
}: Props) {
  const pad = height / 2 + 6;
  const track = Math.max(1, width - pad * 2);
  const pan = usePanGesture({
    onBegin: (e) => {
      'worklet';
      dragging.value = true;
      value.value = Math.min(1, Math.max(0, (e.x - pad) / track));
    },
    onUpdate: (e) => {
      'worklet';
      value.value = Math.min(1, Math.max(0, (e.x - pad) / track));
    },
    onFinalize: () => {
      'worklet';
      dragging.value = false;
      onSettle();
    },
  });

  const thumbX = useDerivedValue(() => pad + value.value * track);
  const cells = useMemo(() => {
    if (!checkerboard) {
      return [];
    }
    const size = height / 2;
    const list: { x: number; y: number }[] = [];
    for (let x = pad; x < pad + track; x += size) {
      for (let row = 0; row < 2; row++) {
        if ((Math.floor(x / size) + row) % 2 === 0) {
          list.push({ x, y: row * size });
        }
      }
    }
    return list;
  }, [checkerboard, height, pad, track]);

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width, height: height + 16, justifyContent: 'center' }}>
        <Canvas style={{ width, height: height + 16 }}>
          <Group transform={[{ translateY: 8 }]}>
            <RoundedRect
              x={0}
              y={0}
              width={width}
              height={height}
              r={height / 2}
              color="#FFFFFF"
            />
            {cells.map((cell, i) => (
              <Rect
                key={i}
                x={cell.x}
                y={cell.y}
                width={height / 2}
                height={height / 2}
                color="#D0D0D0"
              />
            ))}
            <RoundedRect
              x={0}
              y={0}
              width={width}
              height={height}
              r={height / 2}
            >
              <LinearGradient
                start={vec(0, 0)}
                end={vec(width, 0)}
                colors={colors}
              />
            </RoundedRect>
            <Circle
              cx={thumbX}
              cy={height / 2}
              r={height / 2 + 6}
              color={foreground}
            />
            <Circle
              cx={thumbX}
              cy={height / 2}
              r={height / 2 + 2}
              color={thumbColor}
            />
          </Group>
        </Canvas>
      </View>
    </GestureDetector>
  );
}
