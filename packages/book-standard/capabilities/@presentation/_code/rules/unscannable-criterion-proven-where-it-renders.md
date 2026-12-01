---
level: must
fact-type: test-code-proves-artefact
about:
  role: test-code
  concept: spec
with: []
tightens: null
---

Every accessibility criterion a **spec**'s environment cannot judge is proven where the **platform** renders or by a test of its deciding **values**. Contrast in a simulated **document** is such a criterion.

## Why

A scan in an environment that computes no layout or colour passes such a criterion whatever the screen shows, so its violation ships unseen.

## Examples

```pseudo title="Avoid"
# cart/presentation/components/price-tag/__tests__/price-tag.test
test "should pass the accessibility scan when discounted"
  # Act
  render PriceTag({ price: createMoney(), isDiscounted: true })

  # Assert
  assert scanAccessibility() has no violations   # contrast passes with no colour computed
```

```pseudo title="Prefer"
# cart/presentation/components/price-tag/__tests__/price-tag.test
test "should pass the accessibility scan when discounted"
  # Act
  render PriceTag({ price: createMoney(), isDiscounted: true })

  # Assert
  assert scanAccessibility() has no violations

# libs/ui/theme/__tests__/theme.test
for mode in theme.modes
  test "should give discounted text 4.5:1 on its surface when " + mode.name
    # Act
    let ratio = contrast(mode.textDiscount, mode.surface)

    # Assert
    assert ratio >= 4.5
```
