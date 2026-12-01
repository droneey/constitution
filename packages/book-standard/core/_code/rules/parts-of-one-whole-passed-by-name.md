---
level: should
fact-type: function-takes-parameter
about:
  role: function
  concept: function
with: []
tightens: null
---

Every **function** takes the parts of one whole, such as the fields of an order or the options of a **call**, by **name** at the **call** site, as one named object or as keyword arguments where the **language** has them, whatever their number, never by position. Exempt: a **function with a framework's signature**.

## Why

The parts of one whole passed by position are swapped unseen and grow with the whole, while a value named at the call site says what it is.

## Examples

```pseudo title="Avoid"
let line = OrderLine.create(productId, 3, unitPrice)
```

```pseudo title="Prefer"
let line = OrderLine.create({
  productId,
  quantity: 3,
  unitPrice,
})
```
