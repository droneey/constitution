---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: announcement}
with: [presentation]
tightens: null
---

Every **live region** that carries no urgent **announcement** is polite, never assertive.

## Why

An assertive announcement cuts off what its listener is hearing, so a status sent to one interrupts them for what could have waited — WCAG 2.2, Status Messages.

It builds on `announcement-interrupts-only-when-urgent`.

## Examples

```html title="Avoid"
<p aria-live="assertive">Notebook added to your cart.</p> <!-- cuts off what is being read -->
```

```html title="Prefer"
<p role="status">Notebook added to your cart.</p>
```
