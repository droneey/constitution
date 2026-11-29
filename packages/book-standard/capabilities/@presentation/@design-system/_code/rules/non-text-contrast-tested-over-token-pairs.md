---
level: must
fact-type: case-exercises-value
about: {role: value, concept: design-token}
with: []
tightens: null
---

Every non-text **design token**'s contrast is tested over each background **design token** it is meant to sit on, in every **theme mode**. A non-text **design token** draws a **control** or a graphic, such as a border, a focus ring or an icon, and its pairs are declared beside the **design tokens**.

## Why

A border or a focus ring checked screen by screen misses the pair the next screen uses, and a change of token that fades it ships until someone looks at that screen in that theme mode — WCAG 2.2, Non-text Contrast.

It builds on `control-meets-the-non-text-contrast-minimum`.

## Examples

```pseudo title="Avoid"
# libs/ui/theme/contrast-pairs
let textPairs = [
  { text: "color.text.default", on: ["color.surface.default"] }
]
# no pair for color.border.focus or color.border.control
```

```pseudo title="Prefer"
# libs/ui/theme/contrast-pairs
let nonTextPairs = [
  { mark: "color.border.focus", on: ["color.surface.default", "color.surface.muted"] },
  { mark: "color.border.control", on: ["color.surface.default"] }
]

# libs/ui/theme/__tests__/contrast-pairs.test
for each mode in themeModes, { mark, on } in nonTextPairs, background in on
  test "should show {mark} on {background} when in {mode}"
    # Act
    let ratio = computeContrastRatio(resolve(mark, mode), resolve(background, mode))

    # Assert
    assert ratio >= 3
```
