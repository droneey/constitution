---
level: must
fact-type: artefact-reaches-artefact
about: {role: reached, concept: css-class}
with: []
tightens: null
---

Every **CSS class** a **stylesheet** declares is used by markup. Exempt: a **CSS class** a **package** offers other **packages** through the **stylesheet** it publishes.

## Why

An unused class is dead code nobody dares delete, since nothing in the stylesheet shows that it styles nothing.

It builds on `dead-code-deleted`.

## Examples

```css title="Avoid"
@layer components {
  .order-badge {
    border-radius: var(--radius-pill);
  }

  .order-badge-legacy { /* no markup uses it since the redesign */
    border-radius: 0.25rem;
  }
}
```

```css title="Prefer"
@layer components {
  .order-badge {
    border-radius: var(--radius-pill);
  }
}
```
