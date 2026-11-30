# rn-skia-color-picker

[![npm](https://img.shields.io/npm/v/@asaddevworld/skia-color-picker)](https://www.npmjs.com/package/@asaddevworld/skia-color-picker)

A complete colour picker for React Native drawn with Skia: a hue ring around a saturation and value square (or a bar layout), an alpha slider on a checkerboard, a hex field, swatches, and an eyedropper that samples any image with a magnifying loupe. Drags run on the UI thread with Reanimated and Gesture Handler. Every piece is exported on its own.



<a href="https://github.com/asadDevWorld/rn-skia-color-picker/blob/main/docs/demo.mp4"><img src="https://raw.githubusercontent.com/asadDevWorld/rn-skia-color-picker/main/docs/demo.gif" width="300" alt="rn-skia-color-picker demo" /></a>



_Demo recorded on the iOS Simulator from the example app, shown at 2x speed. Full video: [docs/demo.mp4](docs/demo.mp4)._

## Install

```bash
npm install @asaddevworld/skia-color-picker @shopify/react-native-skia react-native-reanimated react-native-worklets react-native-gesture-handler
```

With Expo:

```bash
npx expo install @asaddevworld/skia-color-picker @shopify/react-native-skia react-native-reanimated react-native-worklets react-native-gesture-handler
```

Requires React Native 0.76 or newer, Skia 2, Reanimated 4, and Gesture Handler 3, with `GestureHandlerRootView` at the root.

## Usage

```tsx
import { ColorPicker } from '@asaddevworld/skia-color-picker';

<ColorPicker
  value={hex}
  onChange={setHex}
  swatches={['#F97316', '#22C55E', '#3B82F6']}
/>
```

Sample a colour from an image:

```tsx
import { Eyedropper } from '@asaddevworld/skia-color-picker';

<Eyedropper image={skImage} width={320} onPick={setHex} />
```

Build your own layout from the pieces:

```tsx
import { useColorState, HueWheel, SaturationValueArea, ChannelSlider } from '@asaddevworld/skia-color-picker';
```

## API

### `ColorPicker` props

| prop | type | default | description |
|---|---|---|---|
| `value` / `defaultValue` | `string` | `'#6C8CFF'` | Hex, `#RRGGBB` or `#RRGGBBAA`. |
| `onChange` | `(hex) => void` | | While dragging, once per colour change. |
| `onChangeEnd` | `(hex) => void` | | On release, swatch tap, or a valid hex entry. |
| `layout` | `'wheel' \| 'bar'` | `'wheel'` | Hue ring around the square, or a hue bar under it. |
| `size` | `number` | `280` | Width of the picker. |
| `showAlpha` | `boolean` | `true` | Alpha slider. |
| `showHex` | `boolean` | `true` | Hex field and live label. |
| `swatches` | `string[]` | | Preset colours. |
| `haptics` | `(event: 'tick' \| 'settle') => void` | | Swatch tap and release. |
| `foreground` | `string` | `'#FFFFFF'` | Thumb borders and text. |

### `Eyedropper` props

| prop | type | description |
|---|---|---|
| `image` | `SkImage` | The image to sample. Pixels are read once. |
| `width`, `height` | `number` | Display size; height defaults to the image ratio. |
| `onPick` | `(hex) => void` | On release. |
| `onHover` | `(hex) => void` | While moving. |

### Pieces

`HueWheel`, `SaturationValueArea`, `ChannelSlider`, `Swatches`, `HexField`, and the `useColorState` hook that holds hue, saturation, value and alpha as shared values and reports hex changes.

### Conversions

`hexToHsv`, `hsvToHex`, `hexToRgba`, `rgbaToHex`, `hsvToRgba`, `rgbaToHsv`, `rgbaToCss`. All are worklets, so they can run on the UI thread.

## Behaviour notes

- Dragging the ring sets hue and recolours the square live. Dragging the square sets saturation (x) and value (y).
- The hex field accepts 3, 6 or 8 digits with or without `#`, upper-cases as you type, and applies on a complete value or on blur.
- A grey colour keeps the previous hue so the ring thumb does not jump to red.
- The eyedropper's loupe magnifies the pixels four times and shows the sampled colour in its centre.

## Example app

```bash
yarn
yarn example ios
```

A preview card with copy to clipboard, the picker with a wheel or bar layout toggle, and an eyedropper over an image drawn at runtime.

## Credits

Inspired by the Skia colour picker demo by Enzo Mangano at reactiive.io. Implemented from scratch for this package.

## License

MIT © Asad Ali
