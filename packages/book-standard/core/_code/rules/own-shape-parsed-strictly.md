---
level: must
fact-type: parse-reads-shape
about:
  role: shape
  concept: shape
with: []
tightens: null
---

Every **shape** the **program** owns is parsed strictly,
a **configuration file** its **user** writes included.
Exempt: a **shape written across versions**,
such as a stored record or a message between the **program**'s instances.

## Why

A loose parse of the program's own shape lets in what the program does not know,
and the mistake surfaces far from where it entered.

## Examples

```pseudo title="Avoid"
# orders/presentation/schemas/place-order-request.schema
let placeOrderRequest = looseObject({
  cartId: String,
  deliveryMethod: String,
})
```

```pseudo title="Prefer"
# orders/presentation/schemas/place-order-request.schema
let placeOrderRequest = strictObject({
  cartId: String,
  deliveryMethod: enumeration(deliveryMethods),
})
```
