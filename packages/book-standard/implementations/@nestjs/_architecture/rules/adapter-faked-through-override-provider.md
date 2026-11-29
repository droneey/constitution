---
level: should
fact-type: code-receives-dependency
about: {role: code, concept: spec}
with: []
tightens: null
---

Every **spec** replaces an **adapter** by binding its token to a **fake** with `overrideProvider`.

## Why

An adapter replaced by patching its module or the import of it proves a program the injector never builds, and breaks when the module moves.

## Examples

```ts title="Avoid"
vi.mock('../../infrastructure/postgres/order-repository.adapter', () => ({
  OrderRepositoryAdapter: OrderRepositoryFake,
}));

const moduleRef = await Test.createTestingModule({ imports: [RootModule] }).compile();
```

```ts title="Prefer"
const moduleRef = await Test.createTestingModule({ imports: [RootModule] })
  .overrideProvider(ORDER_REPOSITORY)
  .useValue(new OrderRepositoryFake([createOrder()]))
  .compile();
```
