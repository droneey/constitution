---
level: must
fact-type: name-written-in-case
about: {role: name, concept: name}
with: []
tightens: name-cased-by-the-typescript-conventions
---

Every **component**'s **name** is written in PascalCase.

## Why

React renders a lower-case name as an element of the platform, so a component named so is never rendered as itself.

## Examples

```tsx title="Avoid"
export const cartSummary = ({ cart }: CartSummaryProps): ReactElement => (
  <p>{formatMoney(cart.total)}</p>
);
```

```tsx title="Prefer"
export const CartSummary = ({ cart }: CartSummaryProps): ReactElement => (
  <p>{formatMoney(cart.total)}</p>
);
```
