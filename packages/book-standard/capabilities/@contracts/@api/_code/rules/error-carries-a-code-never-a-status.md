---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: error
with: []
tightens: null
---

Every **error** the **program** raises while serving an **API request** carries a code,
never a status or an **answer** of the protocol.
Every **expected failure** of an **API request** is answered with the **answer** its code maps to,
carrying its code and its details.

## Why

A status chosen where the error is raised ties that code to one protocol,
and the answer is then decided in two places that drift apart.

## Examples

```pseudo title="Avoid"
# checkout/domain/cart/errors/cart-empty.error
class CartEmptyError extends Error
  status = 422
  cartId: CartId
```

```pseudo title="Prefer"
# checkout/domain/cart/errors/cart-empty.error
class CartEmptyError extends Error
  code = "cart.empty"
  cartId: CartId
```
