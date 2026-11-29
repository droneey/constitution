---
level: must
fact-type: artefact-reaches-artefact
about: {role: reacher, concept: stylesheet}
with: [presentation]
tightens: null
---

Every **component**'s **stylesheet** styles only the **component**'s own **elements**. Its **style rules** sit in `@scope (<its root>) to (<its slots>)`, or under its root's **CSS class** where a browser the **program** supports does not read `@scope`.

## Why

A rule that leaks reaches every screen that loads the component, and the lower boundary keeps it out of the content other components render in its slots.

## Examples

```css title="Avoid"
/* src/features/orders/presentation/components/order-card/order-card.css */
@layer components {
  .title {
    font-size: 1.125rem;
  }
}
```

```css title="Prefer"
/* src/features/orders/presentation/components/order-card/order-card.css */
@layer components {
  @scope (.order-card) to (.order-card-slot) {
    .title {
      font-size: 1.125rem;
    }
  }
}
```
