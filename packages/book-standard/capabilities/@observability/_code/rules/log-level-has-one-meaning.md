---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: log-record}
with: []
tightens: null
---

Every **log record** is written at the one level whose meaning fits it. An error says that someone acts; a warning, that the **work** degraded and may need action; info, a step of normal **work**; debug, detail for a developer.

## Why

An error logged for what needs no action pages someone for nothing, until the alert on errors is ignored and a real one is missed.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/queries/show-cart
catch CartNotFoundError as failure
  logger.error("cart not found", { cartId: input.cartId })  # pages someone for a stale link

  return notFound(failure)
```

```pseudo title="Prefer"
# carts/presentation/bindings/queries/show-cart
catch CartNotFoundError as failure
  logger.info("cart not found", { cartId: input.cartId })

  return notFound(failure)
```
