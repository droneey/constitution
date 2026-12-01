---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: element
with:
- presentation
tightens: null
---

Every **element** that stays in view while its scroll container scrolls reserves its size as that container's `scroll-padding`. Such an **element** is sticky or fixed, such as a header, a footer or a banner.

## Why

Focus moved under a sticky header is focus the user cannot see, while a reserved padding makes the browser scroll a focused element clear of it — WCAG 2.2, Focus Not Obscured (Minimum).

It builds on `wcag-aa-conformance`.

## Examples

```css title="Avoid"
@layer components {
  .store-header {
    position: sticky;
    inset-block-start: 0;
    block-size: 4rem;
  }
}
```

```css title="Prefer"
@layer base {
  :where(:root) {
    --store-header-height: 4rem;
    scroll-padding-block-start: var(--store-header-height);
  }
}

@layer components {
  .store-header {
    position: sticky;
    inset-block-start: 0;
    block-size: var(--store-header-height);
  }
}
```
