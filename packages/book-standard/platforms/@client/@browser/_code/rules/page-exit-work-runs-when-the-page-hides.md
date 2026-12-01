---
level: must
fact-type: code-runs-work
about:
  role: work
  concept: work
with: []
tightens: null
---

Every **page**'s exit **work** runs when the **page** hides, never on unload. That **work**, such as saving its **state** or sending a last report, runs when `visibilitychange` reports `hidden` or on `pagehide`, never in an `unload` **handler**.

## Why

Browsers no longer fire `unload` reliably, and a page that listens for it is kept out of the back/forward cache, so its last work is lost and the way back is slow.

## Examples

```ts title="Avoid"
window.addEventListener("unload", () => {
  navigator.sendBeacon("/api/cart-drafts", JSON.stringify(readCartDraft()));
});
```

```ts title="Prefer"
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    navigator.sendBeacon("/api/cart-drafts", JSON.stringify(readCartDraft()));
  }
});
```
