import { StyleSheet, TextInput } from 'react-native';
import Animated, {
  useAnimatedProps,
  type SharedValue,
} from 'react-native-reanimated';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/** Shows the live hex while dragging without re-rendering React. */
export function LiveHexLabel({
  hex,
  color,
}: {
  hex: SharedValue<string>;
  color: string;
}) {
  const animatedProps = useAnimatedProps(() => ({
    text: hex.value,
    defaultValue: hex.value,
  }));
  return (
    <AnimatedTextInput
      editable={false}
      animatedProps={animatedProps}
      style={[styles.label, { color }]}
      importantForAccessibility="no"
      accessibilityElementsHidden
    />
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 15,
    fontWeight: '600',
    opacity: 0.7,
    padding: 0,
    fontVariant: ['tabular-nums'],
  },
});
