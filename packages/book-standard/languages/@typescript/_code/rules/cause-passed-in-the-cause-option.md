---
level: must
fact-type: value-holds-value
about: {role: whole, concept: error}
with: []
tightens: error-keeps-its-cause
---

Every **error** that maps another passes it in the `cause` option of its constructor.

## Why

A cause kept anywhere but the standard `cause` is missed by the runtimes, loggers and debuggers that print the chain, so the original failure vanishes under the one that replaced it.

## Examples

```ts title="Avoid"
// src/features/orders/infrastructure/postgres/order-repository.adapter.ts
export const createOrderRepository = (pool: Pool): OrderRepositoryPort => ({
  add: async (order, context) => {
    try {
      await insertOrder(pool, convertToOrderRow(order), context);
    } catch (error) {
      if (error instanceof DatabaseError && error.code === UNIQUE_VIOLATION) {
        throw new OrderAlreadyExistsError(order.id);  // the database error is lost
      }
      throw error;
    }
  },
});
```

```ts title="Prefer"
// src/features/orders/infrastructure/postgres/order-repository.adapter.ts
export const createOrderRepository = (pool: Pool): OrderRepositoryPort => ({
  add: async (order, context) => {
    try {
      await insertOrder(pool, convertToOrderRow(order), context);
    } catch (error) {
      if (error instanceof DatabaseError && error.code === UNIQUE_VIOLATION) {
        throw new OrderAlreadyExistsError(order.id, { cause: error });
      }
      throw error;
    }
  },
});
```
