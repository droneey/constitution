---
level: must
fact-type: code-declares-declaration
about:
  role: code
  concept: nest-module
with: []
tightens: null
---

No **Nest module** of a **feature** is `@Global()`.

## Why

A global module's providers reach every module with no import line, so one feature injects another's providers where no import, and no check of imports, shows that the two are tied.

It builds on `feature-never-imports-a-feature`.

## Examples

```ts title="Avoid"
// src/features/payments/presentation/module/payments.module.ts
@Global()
@Module({
  providers: [PaymentGateway],
  exports: [PaymentGateway],
})
export class PaymentsModule {}
```

```ts title="Prefer"
// src/features/payments/presentation/module/payments.module.ts
@Module({
  providers: [PaymentGateway],
  exports: [PaymentGateway],
})
export class PaymentsModule {}
```
