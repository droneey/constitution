---
level: must
fact-type: value-built-by-code
about: {role: builder, concept: render-helper}
with: [integrations]
tightens: null
---

Only the **render helper** replaces the transport with **captured responses**, never a **spec** of its own accord. A **spec** that needs another **answer** hands it to the **render helper**.

## Why

A transport replaced by hand in each spec drifts from spec to spec, and the spec that forgets it sends its requests to the network.

It builds on `screen-spec-replaces-only-the-transport`.

## Examples

```tsx title="Avoid"
// Arrange
globalThis.fetch = async () => Response.json(cartResponse);

renderScreen(<CartScreen cartId={cartId} />);
```

```tsx title="Prefer"
// Arrange
renderScreen(<CartScreen cartId={cartId} />, {
  responses: { [`GET /carts/${cartId}`]: cartResponse },
});
```
