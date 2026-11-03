import type { HSV } from './utils/color';

export type HapticsCallback = (event: 'tick' | 'settle') => void;

export type PickerLayout = 'wheel' | 'bar';

export interface ColorPickerProps {
  /** Controlled hex, with optional alpha: #RRGGBB or #RRGGBBAA. */
  value?: string;
  defaultValue?: string;
  /** Fires while dragging, once per colour change. */
  onChange?: (hex: string) => void;
  /** Fires on release, swatch tap, or a valid hex entry. */
  onChangeEnd?: (hex: string) => void;
  /** Hue ring around the square (default) or a hue bar under it. */
  layout?: PickerLayout;
  /** Width of the picker. Default 280. */
  size?: number;
  showAlpha?: boolean;
  showHex?: boolean;
  /** Preset colours, hex. */
  swatches?: string[];
  haptics?: HapticsCallback;
  /** Thumb border and text colour. */
  foreground?: string;
  accessibilityLabel?: string;
}

export interface ColorState extends HSV {}
