---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: adapter}
with: []
tightens: null
---

Every **adapter** is an `@Injectable()` **class**.

## Why

An adapter in another form is assembled apart from every other part the injector builds, by hand beside the container, and replaced in a spec in a way of its own.

It builds on `program-uses-only-its-frameworks-container`.

## Examples

```ts title="Avoid"
// src/features/orders/infrastructure/postgres/order-repository.adapter.ts
export const createOrderRepository = (pool: Pool): OrderRepositoryPort => ({
  find: async (orderId) => restoreOrder(await selectOrder(pool, orderId)),
});
```

```ts title="Prefer"
// src/features/orders/infrastructure/postgres/order-repository.adapter.ts
@Injectable()
export class OrderRepositoryAdapter implements OrderRepositoryPort {
  constructor(private readonly database: DatabasePool) {}

  async find(orderId: OrderId): Promise<Order | undefined> {
    return restoreOrder(await selectOrder(this.database.pool, orderId));
  }
}
```
