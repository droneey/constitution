---
level: must
fact-type: case-exercises-value
about:
  role: value
  concept: interface-state
with: []
tightens: null
---

Each **interface state** the **interface** renders is scanned for accessibility, with no violation, in the narrowest **spec** the **platform** renders it in. A **component**'s **interface states** are scanned in the **component**'s **spec** where the **platform** renders a **component** alone, and the **interface states** a **screen** adds in the **screen**'s. No wider **spec** adds a scan for an **interface state** a narrower one scans. A rule of the scan that judges a whole page, such as one on its landmarks, runs only in a **screen**'s **spec**.

## Why

A state never scanned ships the violations a tool would have caught on every change, before a person meets them, and one scanned in every spec that renders it costs a run for no problem the first scan missed.

## Examples

```pseudo title="Avoid"
# cart/presentation/components/cart-line/__tests__/cart-line.test
for stock in [InStock, OutOfStock]
  test "should pass the accessibility scan when " + stock
    # Act
    render CartLine({ line: createLine({ stock }) })

    # Assert
    assert scanAccessibility() has no violations

# presentation/screens/cart-screen/__tests__/cart-screen.test
for stock in [InStock, OutOfStock]   # the line's states again, the empty cart never
  test "should pass the accessibility scan when its line is " + stock
    # Act
    render CartScreen({ cart: createCart({ lines: [createLine({ stock })] }) })

    # Assert
    assert scanAccessibility() has no violations
```

```pseudo title="Prefer"
# cart/presentation/components/cart-line/__tests__/cart-line.test
for stock in [InStock, OutOfStock]
  test "should pass the accessibility scan when " + stock
    # Act
    render CartLine({ line: createLine({ stock }) })

    # Assert
    assert scanAccessibility() has no violations

# presentation/screens/cart-screen/__tests__/cart-screen.test
test "should pass the accessibility scan when the cart is empty"
  # Act
  render CartScreen({ cart: createCart({ lines: [] }) })

  # Assert
  assert scanAccessibility() has no violations

test "should pass the accessibility scan when the cart holds lines"
  # Act
  render CartScreen({ cart: createCart({ lines: [createLine()] }) })

  # Assert
  assert scanAccessibility() has no violations
```
