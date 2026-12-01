---
level: should
fact-type: code-lies-in-code
about:
  role: whole
  concept: registration
with: []
tightens: null
---

When the **calling framework** fixes the place of **registration**, the root's **registration** there holds only the **address**, its **parse** and the handoff. Every guard or loader the **calling framework** runs there only applies the **answer** its **binding unit** or **interface-wide unit** decided. Such a place is a **folder** or a **manifest**.

## Why

A decision kept in a registration sits where no case proves it — Humble Object.

## Examples

```pseudo title="Avoid"
# root/routes/orders/[orderId]/cancel
function handle(request)
  if not request.user.roles.includes(Admin) then
    return forbidden()

  return cancelOrderBinding(request)
```

```pseudo title="Avoid"
# root/routes/admin/guard
function guard(request)
  if not request.user.roles.includes(Admin) then
    return deny()

  return allow()
```

```pseudo title="Prefer"
# root/routes/orders/[orderId]/cancel
function handle(request)
  let input = parseCancelOrderRoute(request.params)
  return cancelOrderBinding(input, request)
```

```pseudo title="Prefer"
# root/routes/admin/guard
function guard(request)
  return adminGuard.decide(request)
```
