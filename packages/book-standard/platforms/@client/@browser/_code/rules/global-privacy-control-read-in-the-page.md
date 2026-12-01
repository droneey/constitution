---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: page
with:
- people
tightens: null
---

Wherever the **opt-out preference signal** binds the **product**, every **page** that tracks, by **setting** a tracker of its own or by handing data to one, reads the signal in the **page** before it tracks, from `navigator.globalPrivacyControl`.

## Why

A request's header reaches only the server, so a page that tracks in the tab without reading the signal itself tracks a person who opted out.

## Examples

```ts title="Avoid"
export const trackProductViewed = (productId: ProductId): void => {
  analytics.track(TrackedEvent.ProductViewed, { productId }); // tracks a person who opted out
};
```

```ts title="Prefer"
export const trackProductViewed = (productId: ProductId): void => {
  const optedOut = "globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true;

  if (!optedOut) {
    analytics.track(TrackedEvent.ProductViewed, { productId });
  }
};
```
