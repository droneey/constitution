---
level: should
fact-type: run-executes-artefact
about: {role: artefact, concept: spec}
with: []
tightens: null
---

Every **spec** that uses a **remote-data cache** builds one of its own, and no **remote-data cache** is shared between **specs**.

## Why

A remote-data cache shared between specs carries one spec's data into the next, which then passes or fails by their order.

## Examples

```pseudo title="Avoid"
# carts/presentation/__tests__/show-cart.test
let cache = createTestCache()  # shared by every case below

test "should show the cart's lines"
  ...
```

```pseudo title="Prefer"
# carts/presentation/__tests__/show-cart.test
test "should show the cart's lines"
  # Arrange
  let cache = createTestCache()
  ...
```
