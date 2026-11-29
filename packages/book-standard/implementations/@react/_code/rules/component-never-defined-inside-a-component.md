---
level: must
fact-type: code-lies-in-code
about: {role: part, concept: component}
with: []
tightens: null
---

No **component** is defined inside another **component**.

## Why

A component defined inside another is a new type on every render, so its state resets each time.

## Examples

```tsx title="Avoid"
export const OrderList = ({ orders }: OrderListProps): ReactElement => {
  const OrderItem = ({ order }: OrderItemProps): ReactElement => <li>{order.number}</li>;

  return <ul>{orders.map((order) => <OrderItem key={order.id} order={order} />)}</ul>;
};
```

```tsx title="Prefer"
const OrderItem = ({ order }: OrderItemProps): ReactElement => <li>{order.number}</li>;

export const OrderList = ({ orders }: OrderListProps): ReactElement => (
  <ul>{orders.map((order) => <OrderItem key={order.id} order={order} />)}</ul>
);
```
