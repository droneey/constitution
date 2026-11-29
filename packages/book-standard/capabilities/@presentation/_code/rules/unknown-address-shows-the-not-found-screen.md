---
level: should
fact-type: code-uses-value
about: {role: value, concept: screen-address}
with: []
tightens: null
---

Every **screen address** no **screen** answers shows the **program**'s not-found **screen**. That **screen** is apart from the not-found state of a view whose data is missing.

## Why

A mistyped or stale link otherwise ends on a blank page or an error, and the user cannot tell a wrong screen address from a broken program.

## Examples

```pseudo title="Avoid"
Routes(
  Route(path: "/orders", screen: OrdersScreen),
  Route(path: "/orders/:orderId", screen: OrderScreen)
)
```

```pseudo title="Prefer"
Routes(
  Route(path: "/orders", screen: OrdersScreen),
  Route(path: "/orders/:orderId", screen: OrderScreen),
  Route(path: "*", screen: NotFoundScreen)
)
```
