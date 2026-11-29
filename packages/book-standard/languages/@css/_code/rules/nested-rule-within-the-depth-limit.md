---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: style-rule}
with: []
tightens: null
---

Every nested **style rule** sits no deeper than the depth the project sets, three levels where it sets none. The depth is counted from the rule outside any nesting.

## Why

Each level of nesting is a selector the reader must join in their head and specificity the next rule must beat, and the joined selector appears nowhere a search can find it.

## Examples

```css title="Avoid"
@layer components {
  @scope (.order-table) {
    tbody {
      & tr {
        & td {
          & a {
            text-decoration-thickness: 0.08em;
          }
        }
      }
    }
  }
}
```

```css title="Prefer"
@layer components {
  @scope (.order-table) {
    td {
      & a {
        text-decoration-thickness: 0.08em;
      }
    }
  }
}
```
