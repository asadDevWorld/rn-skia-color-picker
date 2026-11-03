import { useEffect, useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { hexToRgba } from './utils/color';

interface Props {
  value: string;
  onSubmit: (hex: string) => void;
  foreground: string;
  style?: StyleProp<ViewStyle>;
}

/** A text field for the hex. Accepts 3, 6 or 8 digits with or without the hash. */
export function HexField({ value, onSubmit, foreground, style }: Props) {
  const [text, setText] = useState(value);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) {
      setText(value);
    }
  }, [value, focused]);
  const valid = hexToRgba(text) !== null;
  return (
    <View style={[styles.field, !valid && styles.invalid, style]}>
      <TextInput
        value={text}
        onChangeText={(t) => {
          const next = t.toUpperCase();
          setText(next);
          const parsed = hexToRgba(next);
          if (
            parsed &&
            (next.replace('#', '').length === 6 ||
              next.replace('#', '').length === 8)
          ) {
            onSubmit(next.startsWith('#') ? next : `#${next}`);
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          const parsed = hexToRgba(text);
          if (parsed) {
            onSubmit(text.startsWith('#') ? text : `#${text}`);
          } else {
            setText(value);
          }
        }}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={9}
        style={[styles.input, { color: foreground }]}
        accessibilityLabel="Hex colour"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.4)',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
    justifyContent: 'center',
    minWidth: 120,
  },
  invalid: { borderColor: '#FF6B6B' },
  input: {
    fontSize: 16,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    padding: 0,
  },
});
