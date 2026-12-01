---
level: must
fact-type: code-receives-dependency
about:
  role: code
  concept: module
with: []
tightens: null
---

Every **feature**'s **Nest module** takes each **adapter**, its own **feature**'s included, from the root's **module**. It is a dynamic **module** whose static **method** takes the **modules** to import. It is where the root assembles its **feature**: each provider it lists binds a token to what the root's **module** hands in, or to a **use case** built over it, by `useClass` or `useFactory`, and decides nothing.

## Why

A feature's module that imports its adapters itself fixes them for good, so the root's module no longer names every concrete adapter and a spec cannot pass a fake in their place.

It builds on `composition-root-assembles-the-program`.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/module/orders.module.ts
@Module({
  imports: [OrdersAdaptersModule],
  controllers: [OrdersController],
})
export class OrdersModule {}
```

```ts title="Prefer"
// src/features/orders/presentation/module/orders.module.ts
@Module({})
export class OrdersModule {
  static register({ imports }: OrdersModuleOptions): DynamicModule {
    return { module: OrdersModule, imports, controllers: [OrdersController] };
  }
}

// src/root/root.module.ts
@Module({ imports: [OrdersModule.register({ imports: [OrdersAdaptersModule] })] })
export class RootModule {}
```
