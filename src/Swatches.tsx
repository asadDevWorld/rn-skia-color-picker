import { Pressable, StyleSheet, View } from 'react-native';

interface Props {
  colors: string[];
  onPick: (hex: string) => void;
  selected?: string;
  size?: number;
}

export function Swatches({ colors, onPick, selected, size = 30 }: Props) {
  return (
    <View style={styles.row}>
      {colors.map((hex) => (
        <Pressable
          key={hex}
          onPress={() => onPick(hex)}
          accessibilityRole="button"
          accessibilityLabel={`Colour ${hex}`}
          style={({ pressed }) => [
            styles.swatch,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: hex,
            },
            selected?.toUpperCase().startsWith(hex.toUpperCase()) &&
              styles.selected,
            pressed && styles.pressed,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { borderWidth: 2, borderColor: 'rgba(255,255,255,0.25)' },
  selected: { borderColor: '#FFFFFF', borderWidth: 3 },
  pressed: { opacity: 0.7 },
});
