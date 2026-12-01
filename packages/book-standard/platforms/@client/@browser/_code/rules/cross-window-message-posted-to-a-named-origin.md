---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: origin
with: []
tightens: null
---

Every message the **program** posts to another window or frame names its target **origin**, never `*`.

## Why

A message posted to `*` is read by whatever page that window now shows.

## Examples

```ts title="Avoid"
paymentFrame.contentWindow?.postMessage({ cartId: cart.id }, "*");
```

```ts title="Prefer"
paymentFrame.contentWindow?.postMessage({ cartId: cart.id }, PAYMENT_ORIGIN);
```
