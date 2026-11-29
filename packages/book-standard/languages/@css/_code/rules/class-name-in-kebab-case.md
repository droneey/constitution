---
level: should
fact-type: name-written-in-case
about: {role: name, concept: css-class}
with: []
tightens: name-case-by-kind
---

Every **CSS class** the project declares is written in kebab-case.

## Why

A class spelled in two cases is two classes to the browser, so markup that spells it the other way stays unstyled, and a search for one spelling misses the other.

## Examples

```css title="Avoid"
@layer components {
  @scope (.orderSummary) {
    :scope {
      display: grid;
    }

    .order_total {
      font-weight: 600;
    }
  }
}
```

```css title="Prefer"
@layer components {
  @scope (.order-summary) {
    :scope {
      display: grid;
    }

    .order-total {
      font-weight: 600;
    }
  }
}
```
