---
level: must
fact-type: value-built-by-code
about: {role: builder, concept: module}
with: []
tightens: null
---

Every **module** of a **feature** or of a **composition module** is the place where the root assembles it. The providers it lists are **registrations** the root declares through it, each binding a token to the **implementation** the root's **module** hands in, or to a **use case** built over it, by `useClass` or `useFactory`, and deciding nothing.

## Why

A use case imports no installed dependency, so the injector builds it only through a factory some module registers, and a module whose registrations decide or are found apart from the root's choice hides a concrete choice outside the one place the program is assembled.

It builds on `composition-root-assembles-the-program`.

## Examples

```ts title="Avoid"
@Module({})
export class OrdersModule {
  static register({ imports, isInMemory }: OrdersModuleOptions): DynamicModule {
    return {
      module: OrdersModule,
      imports,
      providers: [
        {
          provide: ORDER_REPOSITORY,
          useClass: isInMemory ? InMemoryOrderRepositoryAdapter : PostgresOrderRepositoryAdapter,
        },
      ],
    };
  }
}
```

```ts title="Prefer"
@Module({})
export class OrdersModule {
  static register({ imports }: OrdersModuleOptions): DynamicModule {
    return {
      module: OrdersModule,
      imports,
      controllers: [OrdersController],
      providers: [
        {
          provide: PLACE_ORDER,
          inject: [ORDER_REPOSITORY],
          useFactory: (orderRepository: OrderRepositoryPort) => createPlaceOrder({ orderRepository }),
        },
      ],
    };
  }
}
```
