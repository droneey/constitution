---
level: must
fact-type: artefact-lies-beside-artefact
about: {role: artefact, concept: element}
with: []
tightens: null
---

No focused **element** is entirely hidden by content the **screen** lays over it, such as a sticky header or a banner.

## Why

A keyboard user whose focus sits under content laid over it neither knows where they are nor sees what they are about to operate — WCAG 2.2, Focus Not Obscured (Minimum).

## Examples

```pseudo title="Avoid"
Page([
  Header({ position: Sticky, height: tokens.size.header }),
  CheckoutForm({ onSubmit: placeOrder })   # a field tabbed to scrolls under the header
])
```

```pseudo title="Prefer"
Page({ scrollPaddingTop: tokens.size.header }, [
  Header({ position: Sticky, height: tokens.size.header }),
  CheckoutForm({ onSubmit: placeOrder })
])
```
