---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: style-rule
with: []
tightens: null
---

Every **style rule** sits in a named **cascade layer**, none outside one and none anonymous. The **layer order** is declared at the top of the **entry stylesheet**, before any layer is filled, and names every **cascade layer** a **stylesheet** fills, an imported **library**'s own included.

## Why

A rule outside every layer beats all inside, and a layer filled before the order is declared, or left out of it, takes its place by accident — CSS Cascading and Inheritance Level 5.

## Examples

```css title="Avoid"
@scope (.cart-badge) {
  :scope {
    border-radius: var(--radius-pill);
  }
}

@layer {
  @scope (.cart-badge) {
    .count {
      font-variant-numeric: tabular-nums;
    }
  }
}
```

```css title="Prefer"
@layer components {
  @scope (.cart-badge) {
    :scope {
      border-radius: var(--radius-pill);
    }

    .count {
      font-variant-numeric: tabular-nums;
    }
  }
}
```

```css title="Avoid"
/* src/styles/main.css */
@import "./components.css" layer(components);
@import "./reset.css" layer(reset);
@layer reset, base, theme, components;
```

```css title="Prefer"
/* src/styles/main.css */
@layer reset, base, theme, components;

@import "./reset.css" layer(reset);
@import "./components.css" layer(components);
```
