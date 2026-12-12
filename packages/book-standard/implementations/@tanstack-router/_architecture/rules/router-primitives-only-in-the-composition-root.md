---
level: must
fact-type: code-imports-dependency
about:
  role: importer
  concept: code
with: []
tightens: null
---

In **production code**, only `${parameter.composition-root}/` imports `@tanstack/react-router`.
Its **routes**, the **router**'s **file** and the navigation the root hands down import it,
never an **adapter** or **code** of `${parameter.libs}/`,
and a **binding unit** that answers the **router**, such as with `notFound`,
takes that **answer** from the **route** that calls it.

## Why

Code that imports the router outside the root changes with every change of the router or of a path,
and a lib or an adapter that imports it knows the program's navigation;
a binding unit handed `notFound` decides when the router answers it without depending on the router.

It builds on `navigation-passed-by-slot`.

## Examples

```tsx title="Avoid"
// src/presentation/screens/orders-screen/orders-screen.tsx
import { useNavigate } from '@tanstack/react-router';

export const OrdersScreen = ({ orders }: OrdersScreenProps): ReactElement => {
  const navigate = useNavigate();

  return (
    <OrderList
      orders={orders}
      onOpen={(orderId) => navigate({ to: '/orders/$orderId', params: { orderId } })}
    />
  );
};
```

```tsx title="Prefer"
// src/root/routes/orders/index.tsx
const OrdersRoute = (): ReactElement => {
  const navigate = Route.useNavigate();

  return (
    <OrdersScreen
      onOpenOrder={(orderId) => navigate({ to: '/orders/$orderId', params: { orderId } })}
    />
  );
};
```
