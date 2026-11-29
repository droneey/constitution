---
level: should
fact-type: code-uses-value
about: {role: code, concept: component}
with: [presentation]
tightens: component-sizes-to-its-container
---

Every **component** adapts to its container's space by a container query, never by a media query on the viewport's width.

## Why

A component sized by the viewport's width overflows a narrow container on a wide screen, since the viewport says nothing about the space the component was given.

## Examples

```css title="Avoid"
@layer components {
  @scope (.order-card) {
    .body {
      display: grid;
      gap: var(--space-2);
    }

    @media (width >= 48rem) {
      .body {
        grid-template-columns: 8rem 1fr;
      }
    }
  }
}
```

```css title="Prefer"
@layer components {
  @scope (.order-card) {
    :scope {
      container-type: inline-size;
    }

    .body {
      display: grid;
      gap: var(--space-2);
    }

    @container (width >= 30rem) {
      .body {
        grid-template-columns: 8rem 1fr;
      }
    }
  }
}
```
