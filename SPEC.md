# rn-skia-color-picker: behaviour spec

Written from the behaviour of an earlier Skia colour picker demo (a gradient area with a draggable
thumb) and from what a production colour picker needs. Built from this document.

## Goal

A complete colour picker drawn with Skia: a hue ring or hue bar, a saturation/value square, an alpha
slider, a hex field, preset swatches, and an eyedropper that samples an image. Everything a design or
drawing app needs, in one component or as parts.

## Public API

```tsx
<ColorPicker
  value="#6C8CFF" onChange={(c) => ...} onChangeEnd={(c) => ...}   // hex with alpha, e.g. #6C8CFFCC
  layout="wheel" | "bar"        // hue ring around the square (default) or a hue bar under it
  showAlpha showHex showSwatches
  swatches={['#F97316', ...]}
  size={280}
  haptics={fn}
/>

const { hsv, hex, rgba } = useColorValue('#6C8CFF')   // helpers
<Eyedropper image={skImage} onPick={(hex) => ...} />  // drag over an image, see a loupe, release to pick
```

Also exported: `HueWheel`, `SaturationValueArea`, `AlphaSlider`, `Swatches`, `HexField` as separate pieces
and `hsvToHex`, `hexToHsv`, `hexToRgba`, `rgbaToHex`.

## Behaviour

Wheel layout: a ring of hue around a square of saturation (x) and value (y). Drag on the ring sets hue;
the square's colours update live. Drag in the square moves the thumb and sets saturation and value. The
thumb shows the current colour with a white border and shadow.

Bar layout: hue bar and alpha bar under the square.

Alpha slider: a checkerboard track with the colour from transparent to opaque.

Hex field: typing a valid hex (3, 6 or 8 digits, with or without #) updates the picker; the field shows
the value in upper case; copy button puts it on the clipboard (example app).

Swatches: a row of circles; tapping one sets the colour and animates the thumb there.

Eyedropper: shows an image; dragging over it shows a magnifying loupe with the colour under the finger;
releasing picks it. Pixel sampling reads from the Skia image (`readPixels`) once at start, then indexes the
buffer per move.

All drags run on the UI thread. onChange fires per frame of change (throttled to colour changes),
onChangeEnd on release. Haptic 'tick' when a swatch is chosen, 'settle' on release.

## Example app

One screen: the full picker in wheel layout, a preview card using the colour, the hex with a copy button,
a toggle for bar layout, and an eyedropper over a sample image from the photo library.
