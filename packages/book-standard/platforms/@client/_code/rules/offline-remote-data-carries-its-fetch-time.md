---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: remote-data}
with: [remote-data]
tightens: null
---

Every piece of **remote data** a **device program** serves offline shows its **user** the **time** it was fetched.

## Why

A value served from the cache looks as fresh as one just fetched, and a user who cannot tell its age acts on data that changed long ago.

## Examples

```tsx title="Avoid"
export const OrdersScreen = (): ReactElement => {
  const { data: orders = [] } = useQuery(ordersQuery);

  return <OrderList orders={orders} />; // as fresh-looking offline as online
};
```

```tsx title="Prefer"
export const OrdersScreen = (): ReactElement => {
  const { data: orders = [], dataUpdatedAt } = useQuery(ordersQuery);
  const online = useOnline();

  return (
    <>
      {!online && <FetchedAt at={Temporal.Instant.fromEpochMilliseconds(dataUpdatedAt)} />}
      <OrderList orders={orders} />
    </>
  );
};
```
