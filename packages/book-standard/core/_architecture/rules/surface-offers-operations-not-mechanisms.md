---
level: should
fact-type: code-offers-code
about: {role: offerer, concept: surface}
with: []
tightens: null
---

Every **feature**'s or **composition module**'s **surface** offers its **operations**, never its mechanisms. It offers its **use cases** and **binding units**, the **units** of its **presentation** the levels above render, the **checked constructors** of its **value objects**, the **predicates** and **derived values** of its **aggregates** and **value objects** and its **domain events**; as **types**, its **aggregates** with their **inner entities**, its **value objects**, the read models its **queries** return, its **expected failures** with their codes and the **ports** it asks another **feature** to answer, which composition implements. It never offers its **adapters**, mappers, **wire models**, an **aggregate**'s transitions or, where the **language** lets it, its **rebuild from storage**.

## Why

A caller that reaches a mechanism depends on how the feature works rather than what it does, and breaks when the feature changes how — information hiding.

## Examples

```pseudo title="Avoid"
# features/orders/<surface>
export { placeOrder } from "./application/use-cases"
export { cancel } from "./domain/order/transitions"
export { OrderRowDto } from "./infrastructure/database"
```

```pseudo title="Prefer"
# features/orders/<surface>
export { placeOrder, getOrder } from "./application/use-cases"
export { Order } from "./domain/order/entities"
export { OrderStatus } from "./domain/order/value-objects"
export { OrderAlreadyShippedError } from "./domain/order/errors"
```
