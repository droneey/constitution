---
level: must
fact-type: artefact-has-name
about:
  role: artefact
  concept: screen
with:
- presentation
tightens: null
---

Every **screen** sets a **document** title of its own,
which a navigation inside the **program** changes with the **screen**.

## Why

A tab, a bookmark, the history and a screen reader name the page by its title,
so screens that share one, or keep the last screen's, cannot be told apart — WCAG 2.2, Page Titled.

## Examples

```tsx title="Avoid"
export const OrderScreen = ({ order }: OrderScreenProps): ReactElement => (
  <OrderDetails order={order} /> // keeps the last screen's title
);
```

```tsx title="Prefer"
export const OrderScreen = ({ order }: OrderScreenProps): ReactElement => (
  <>
    <title>{`Order ${order.number} · Shop`}</title>
    <OrderDetails order={order} />
  </>
);
```
