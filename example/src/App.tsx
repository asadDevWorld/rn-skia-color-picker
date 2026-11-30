import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Skia, type SkImage } from '@shopify/react-native-skia';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  ColorPicker,
  Eyedropper,
  hexToRgba,
  type PickerLayout,
} from '@asaddevworld/skia-color-picker';

const colors = {
  bg: '#0F1115',
  card: '#181B22',
  border: '#262A33',
  text: '#F3F4F6',
  muted: '#9AA0AB',
  accent: '#6C8CFF',
};

const SWATCHES = [
  '#F97316',
  '#22C55E',
  '#3B82F6',
  '#A855F7',
  '#EC4899',
  '#14B8A6',
  '#EAB308',
  '#F3F4F6',
];

/** A colourful image drawn at runtime, so the example needs no asset files. */
function makeSampleImage(width: number, height: number): SkImage | null {
  const surface = Skia.Surface.MakeOffscreen(width, height);
  if (!surface) {
    return null;
  }
  const canvas = surface.getCanvas();
  const paint = Skia.Paint();
  paint.setShader(
    Skia.Shader.MakeLinearGradient(
      { x: 0, y: 0 },
      { x: width, y: height },
      ['#F97316', '#EC4899', '#3B82F6', '#22C55E'].map((c) => Skia.Color(c)),
      null,
      0
    )
  );
  canvas.drawRect({ x: 0, y: 0, width, height }, paint);
  const dots = Skia.Paint();
  for (let i = 0; i < 24; i++) {
    const hue = (i * 37) % 360;
    dots.setColor(Skia.Color(`hsl(${hue}, 90%, 55%)`));
    canvas.drawCircle(
      ((i * 97) % width) + 10,
      ((i * 61) % height) + 10,
      14 + (i % 4) * 6,
      dots
    );
  }
  surface.flush();
  return surface.makeImageSnapshot().makeNonTextureImage();
}

function readable(hex: string): string {
  const rgba = hexToRgba(hex);
  if (!rgba) {
    return '#fff';
  }
  const luma = (0.299 * rgba.r + 0.587 * rgba.g + 0.114 * rgba.b) / 255;
  return luma > 0.6 ? '#111318' : '#FFFFFF';
}

function Home() {
  const insets = useSafeAreaInsets();
  const [hex, setHex] = useState('#6C8CFF');
  const [layout, setLayout] = useState<PickerLayout>('wheel');
  const [copied, setCopied] = useState(false);
  const image = useMemo(() => makeSampleImage(640, 360), []);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>rn-skia-color-picker</Text>
      <View style={[styles.preview, { backgroundColor: hex }]}>
        <Text style={[styles.previewText, { color: readable(hex) }]}>
          {hex}
        </Text>
        <Pressable
          onPress={() => {
            Clipboard.setStringAsync(hex).catch(() => undefined);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
          style={[styles.copy, { borderColor: readable(hex) }]}
        >
          <Text style={[styles.copyText, { color: readable(hex) }]}>
            {copied ? 'Copied' : 'Copy'}
          </Text>
        </Pressable>
      </View>
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.title}>Picker</Text>
          <Pressable
            onPress={() => setLayout(layout === 'wheel' ? 'bar' : 'wheel')}
            style={styles.toggle}
          >
            <Text style={styles.toggleText}>
              {layout === 'wheel' ? 'Wheel layout' : 'Bar layout'}
            </Text>
          </Pressable>
        </View>
        <View style={styles.centre}>
          <ColorPicker
            value={hex}
            onChange={setHex}
            layout={layout}
            size={300}
            swatches={SWATCHES}
          />
        </View>
      </View>
      <View style={styles.card}>
        <Text style={styles.title}>Eyedropper</Text>
        <Text style={styles.hint}>
          Drag over the image. A loupe shows the pixels under your finger.
        </Text>
        {image ? (
          <View style={styles.centre}>
            <Eyedropper image={image} width={320} onPick={setHex} />
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Home />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, gap: 14 },
  heading: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  preview: {
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewText: {
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  copy: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  copyText: { fontWeight: '700' },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  hint: { fontSize: 13, color: colors.muted },
  centre: { alignItems: 'center' },
  toggle: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.bg,
  },
  toggleText: { color: colors.accent, fontWeight: '600' },
});
