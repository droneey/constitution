---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: style-rule
with: []
tightens: null
---

Every **stylesheet** orders its cascade by named **cascade layers** alone. Every **style rule** sits in a named **cascade layer**, none outside one and none anonymous. The **layer order** is declared at the top of the **entry stylesheet**, before any layer is filled. Every global **style** sits in the **entry stylesheet** or a **stylesheet** it imports for the whole **program**. A component's **style rules** sit in `@scope (<its root>) to (<its slots>)`, or under its root's **CSS class** where a supported browser lacks `@scope`. Every default meant to be overridden wraps its **selectors** in `:where()`. The **layer order** names every **cascade layer** a **stylesheet** fills, an imported **library**'s own included.

## Why

A rule outside every layer beats all inside, a layer filled before the order is declared lands by accident, a global style in a component changes with whether it is loaded, and a default with specificity forces overrides to escalate — CSS Cascading and Inheritance Level 5.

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
