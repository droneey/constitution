---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: effect-hook
with: []
tightens: null
---

Every **effect hook** a **component** needs is called by a **React hook** in a hooks **file**, never in a **file** that holds a **component**. That hooks **file** is the **component**'s own beside it, `<name>.hooks.ts`, or that of a **React hook** it shares with other **components**.

## Why

Effect hooks called in a component file tie its markup to what they synchronise with, so the component cannot be read as its markup or rendered in a spec without them running.

## Examples

```tsx title="Avoid"
// order-tracker.tsx
export const OrderTracker = ({ orderId }: OrderTrackerProps): ReactElement => {
  const orderFeed = useOrderFeed();
  const [status, setStatus] = useState<OrderStatus>('placed');

  useEffect(() => orderFeed.watch(orderId, setStatus), [orderFeed, orderId]);

  return <StatusBadge status={status} />;
};
```

```tsx title="Prefer"
// order-tracker.hooks.ts
export const useOrderStatus = (orderId: OrderId): OrderStatus => {
  const orderFeed = useOrderFeed();
  const [status, setStatus] = useState<OrderStatus>('placed');

  useEffect(() => orderFeed.watch(orderId, setStatus), [orderFeed, orderId]);

  return status;
};

// order-tracker.tsx
export const OrderTracker = ({ orderId }: OrderTrackerProps): ReactElement => (
  <StatusBadge status={useOrderStatus(orderId)} />
);
```
