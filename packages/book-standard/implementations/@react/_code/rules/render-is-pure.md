---
level: must
fact-type: function-changes-runtime-entity
about: {role: function, concept: function}
with: []
tightens: function-answers-or-changes
---

Every **function** React calls to **render**, a **component**'s **render** or a **React hook**, is pure: for the same **props**, **state** and **React context** it returns the same result, changes nothing that existed before the **render** and reads no ref while it runs.

## Why

The Compiler and concurrent rendering run a render more than once; one that is not pure behaves differently each time.

## Examples

```tsx title="Avoid"
let renderCount = 0;

export const OrderRow = ({ order }: OrderRowProps): ReactElement => {
  renderCount += 1;

  return <tr data-at={Date.now()}>{order.number}</tr>;
};
```

```tsx title="Prefer"
export const OrderRow = ({ order }: OrderRowProps): ReactElement => (
  <tr>{order.number}</tr>
);
```
