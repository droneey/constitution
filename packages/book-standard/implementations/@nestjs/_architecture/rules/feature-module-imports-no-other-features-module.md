---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: nest-module
with: []
tightens: null
---

No **feature**'s **Nest module** imports another **feature**'s **Nest module**. It imports only **Nest modules** of its own **feature**, of ${parameter.piece}/ and those an installed **library** ships. No **module** is `@Global()`, but one a **library** ships that only the root's **module** imports.

## Why

A feature's module that imports another feature's ties the two features as an import of code would.

It builds on `feature-never-imports-a-feature`.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/module/orders.module.ts
import { PaymentsModule } from '../../../payments';

@Module({
  imports: [PaymentsModule],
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
```
