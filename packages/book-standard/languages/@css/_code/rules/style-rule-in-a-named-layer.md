---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: style-rule}
with: []
tightens: null
---

Every **style rule** sits in a named **cascade layer**. No **style rule** stays outside every **cascade layer**, and no **cascade layer** is anonymous.

## Why

The layer order, not specificity or the file that loaded last, decides which rule wins, so a rule outside every cascade layer beats every rule inside one, and an anonymous cascade layer cannot be named where the layer order is declared.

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
