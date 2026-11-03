import { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import {
  Canvas,
  Circle,
  Group,
  Image,
  ImageShader,
  type SkImage,
} from '@shopify/react-native-skia';
import {
  runOnJS,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated';
import { rgbaToHex } from './utils/color';

interface Props {
  image: SkImage;
  width: number;
  height?: number;
  /** Fires on release with the colour under the finger. */
  onPick: (hex: string) => void;
  /** Fires while moving. */
  onHover?: (hex: string) => void;
  foreground?: string;
}

const LOUPE = 44;
const ZOOM = 4;

/** Drag over an image to sample a colour with a magnifying loupe. */
export function Eyedropper({
  image,
  width,
  height,
  onPick,
  onHover,
  foreground = '#FFFFFF',
}: Props) {
  const ratio = image.height() / image.width();
  const h = height ?? Math.round(width * ratio);
  const scaleX = image.width() / width;
  const scaleY = image.height() / h;

  const pixels = useMemo(
    () =>
      image.readPixels(0, 0, {
        width: image.width(),
        height: image.height(),
        colorType: 4,
        alphaType: 1,
      }),
    [image]
  );
  const [color, setColor] = useState('#000000');
  const colorRef = useRef(color);
  const x = useSharedValue(width / 2);
  const y = useSharedValue(h / 2);
  const active = useSharedValue(0);

  const sample = useCallback(
    (px: number, py: number, final: boolean) => {
      if (!pixels) {
        return;
      }
      const ix = Math.min(
        image.width() - 1,
        Math.max(0, Math.round(px * scaleX))
      );
      const iy = Math.min(
        image.height() - 1,
        Math.max(0, Math.round(py * scaleY))
      );
      const i = (iy * image.width() + ix) * 4;
      const hex = rgbaToHex({
        r: pixels[i] ?? 0,
        g: pixels[i + 1] ?? 0,
        b: pixels[i + 2] ?? 0,
        a: 1,
      });
      if (hex !== colorRef.current) {
        colorRef.current = hex;
        setColor(hex);
        onHover?.(hex);
      }
      if (final) {
        onPick(hex);
      }
    },
    [pixels, image, scaleX, scaleY, onHover, onPick]
  );

  const pan = usePanGesture({
    onBegin: (e) => {
      'worklet';
      active.value = 1;
      x.value = e.x;
      y.value = e.y;
      runOnJS(sample)(e.x, e.y, false);
    },
    onUpdate: (e) => {
      'worklet';
      x.value = Math.min(width, Math.max(0, e.x));
      y.value = Math.min(h, Math.max(0, e.y));
      runOnJS(sample)(x.value, y.value, false);
    },
    onFinalize: () => {
      'worklet';
      active.value = 0;
      runOnJS(sample)(x.value, y.value, true);
    },
  });

  const loupeY = useDerivedValue(() => y.value - LOUPE - 12);
  const loupeTransform = useDerivedValue(() => [
    { translateX: x.value - x.value * ZOOM },
    { translateY: loupeY.value - y.value * ZOOM },
    { scale: ZOOM },
  ]);
  const loupeR = useDerivedValue(() => active.value * LOUPE);
  const ringR = useDerivedValue(() => active.value * (LOUPE + 3));

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width, height: h }}>
        <Canvas style={{ width, height: h }}>
          <Image
            image={image}
            x={0}
            y={0}
            width={width}
            height={h}
            fit="fill"
          />
          <Circle cx={x} cy={loupeY} r={ringR} color={foreground} />
          <Group>
            <Circle cx={x} cy={loupeY} r={loupeR}>
              <ImageShader
                image={image}
                fit="fill"
                rect={{ x: 0, y: 0, width, height: h }}
                transform={loupeTransform}
              />
            </Circle>
          </Group>
          <Circle cx={x} cy={loupeY} r={5} color={color} />
          <Circle
            cx={x}
            cy={loupeY}
            r={5}
            color={foreground}
            style="stroke"
            strokeWidth={1.5}
          />
        </Canvas>
      </View>
    </GestureDetector>
  );
}
