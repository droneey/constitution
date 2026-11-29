---
level: must
fact-type: code-offers-code
about: {role: offerer, concept: module}
with: []
tightens: null
---

Every **module** exports by **name**, never by `export default`. Exempt: a **module** whose default export a **framework** or a **tool** reads, such as a **configuration file** `*.config.ts`, under a **suppression** that names it.

## Why

A default export takes whatever name each import gives it, so a search misses the uses under other names and a rename does not reach them.

## Examples

```ts title="Avoid"
// src/features/orders/application/use-cases/commands/cancel-order.use-case.ts
export default ({ orderRepository }: CancelOrderDependencies) =>
  async ({ orderId }: CancelOrderInput, context: Context): Promise<void> => {
    const order = await orderRepository.find(orderId, context);
    if (order === undefined) {
      throw new OrderNotFoundError(orderId);
    }
    await orderRepository.save(cancel(order), context);
  };
```

```ts title="Prefer"
// src/features/orders/application/use-cases/commands/cancel-order.use-case.ts
export const createCancelOrder =
  ({ orderRepository }: CancelOrderDependencies) =>
  async ({ orderId }: CancelOrderInput, context: Context): Promise<void> => {
    const order = await orderRepository.find(orderId, context);
    if (order === undefined) {
      throw new OrderNotFoundError(orderId);
    }
    await orderRepository.save(cancel(order), context);
  };
```
