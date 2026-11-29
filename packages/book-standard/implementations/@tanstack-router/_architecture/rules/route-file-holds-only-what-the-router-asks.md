---
level: should
fact-type: code-lies-in-code
about: {role: whole, concept: route}
with: []
tightens: fixed-registration-holds-only-the-handoff
---

Every **route file** holds only what the **router** asks of it. It registers one **screen** of the **program's presentation**: it holds the **screen**'s **address** and its **schema**, takes its **pending** and **error** **components** from the **surface** of the **screen**'s **module**, leaves what its **loader** and guard decide to **binding units**, and hands the **screen** its parameters, **links**, navigations and its **error** **component**'s retry; a layout **route** hands its **screen** `<Outlet/>` as a slot.

## Why

A decision kept in a route file sits in the root, which no spec proves, and a screen that reaches the router itself renders only inside it; a route that only registers needs no spec, and what the router renders around the screen is proven with the screen's module — Humble Object.

## Examples

```tsx title="Avoid"
// src/root/routes/orders/$orderId.tsx
const OrderRoute = (): ReactElement => {
  const { orderId } = Route.useParams();
  const { data: order } = useSuspenseQuery(buildOrderQueryOptions(useUseCases().getOrder, orderId));

  return <h1>{order.status === 'shipped' ? t`Shipped` : order.number}</h1>;
};
```

```tsx title="Prefer"
// src/root/routes/orders/$orderId.tsx
import { OrderScreen, OrderScreenPending } from '../../../presentation';

const OrderRoute = (): ReactElement => {
  const { orderId } = Route.useParams();

  return <OrderScreen orderId={orderId} />;
};

export const Route = createFileRoute('/orders/$orderId')({
  params: { parse: parseOrderParams },
  component: OrderRoute,
  pendingComponent: OrderScreenPending,
  errorComponent: OrderRouteFailure,
});
```
