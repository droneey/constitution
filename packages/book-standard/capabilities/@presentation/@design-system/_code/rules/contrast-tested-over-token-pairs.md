---
level: must
fact-type: case-exercises-value
about: {role: value, concept: design-token}
with: []
tightens: null
---

Every **text** **design token**'s contrast is tested over each background **design token** it is meant to sit on, in every **theme mode**. Those pairs are declared beside the **design tokens**.

## Why

Contrast checked screen by screen misses the pair the next screen uses, and a change of token that breaks a pair ships until someone looks at that screen in that theme mode — WCAG 2.2, Contrast (Minimum).

It builds on `content-meets-the-contrast-minimum`.

## Examples

```pseudo title="Avoid"
test "should keep the checkout screen readable"
  # Arrange
  let screen = render(CheckoutScreen, { mode: "light" })
  # Act
  let violations = findContrastViolations(screen)

  # Assert
  assert violations is []
```

```pseudo title="Prefer"
# libs/ui/theme/contrast-pairs
let textPairs = [
  { text: "color.text.default", on: ["color.surface.default", "color.surface.muted"] },
  { text: "color.text.muted", on: ["color.surface.default"] }
]

# libs/ui/theme/__tests__/contrast-pairs.test
for each mode in themeModes, { text, on } in textPairs, background in on
  test "should read {text} on {background} when in {mode}"
    # Act
    let ratio = computeContrastRatio(resolve(text, mode), resolve(background, mode))

    # Assert
    assert ratio >= 4.5
```
