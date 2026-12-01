---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: value
with: []
tightens: null
---

Every **value** with an **invariant** is built only through its **checked constructor**, so a **value** that exists is valid. A **value** with an **invariant** and a **starting transition** is built only through that transition, its **rebuild from storage** and the **functions** that change it. Each of them checks every **invariant** of what it builds. Exempt: from the first sentence, a **value** with a **starting transition**.

## Why

A value built around its check, or by a transition, a rebuild or a change that skips one invariant, can exist invalid, so every caller checks it again, and the one that forgets passes it on — parse, don't validate.

## Examples

```pseudo title="Avoid"
type Quantity = Int

function addToCart(cart, count: Int)
  let quantity: Quantity = count
  ...
# each caller checks count >= 1,
# or forgets to
```

```pseudo title="Prefer"
type Quantity = Brand<Int, "Quantity">

function Quantity.create(count: Int)
  if count < 1 then
    throw new InvalidQuantityError()

  return count as Quantity
```
