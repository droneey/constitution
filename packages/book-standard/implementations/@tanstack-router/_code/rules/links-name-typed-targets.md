---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: link}
with: []
tightens: null
---

Every **link** names its **route** by typed `to` and `params`, never a **path** built from **strings**. **Link** data handed to another **component** is built with `linkOptions`.

## Why

A typed target fails the type check when the route moves; a built string fails in the user's hands.

## Examples

```tsx title="Avoid"
<Link to={`/orders/${order.id}`}>{order.number}</Link>
```

```tsx title="Prefer"
<Link to="/orders/$orderId" params={{ orderId: order.id }}>
  {order.number}
</Link>
```
