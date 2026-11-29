---
level: should
fact-type: code-receives-dependency
about: {role: contract, concept: port}
with: []
tightens: null
---

Every **collaborator** that stands for a **port** is injected by a token. The token is a `Symbol`, or a **class** with no member that serves only as the token, named by `@Inject` and bound to its **implementation** with `useClass` or `useFactory` in a **module**'s `providers: [...]`, and it is never the **parameter**'s **type**.

## Why

Nest injects a parameter without `@Inject` by its declared class, so a port, an interface gone at run time, reaches a constructor only through a token, and a constructor that names the adapter class instead fixes it for every caller — the dependency inversion principle.

It builds on `unit-receives-its-dependencies-by-contract`.

## Examples

```ts title="Avoid"
@Module({
  providers: [
    OrderRepositoryAdapter,
    {
      provide: PLACE_ORDER,
      inject: [OrderRepositoryAdapter],
      useFactory: (orderRepository: OrderRepositoryAdapter) =>
        createPlaceOrder({ orderRepository }),
    },
  ],
})
export class OrdersAdaptersModule {}
```

```ts title="Prefer"
@Module({
  providers: [
    { provide: ORDER_REPOSITORY, useClass: OrderRepositoryAdapter },
    {
      provide: PLACE_ORDER,
      inject: [ORDER_REPOSITORY],
      useFactory: (orderRepository: OrderRepositoryPort) => createPlaceOrder({ orderRepository }),
    },
  ],
})
export class OrdersAdaptersModule {}
```
