---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: module}
with: []
tightens: null
---

No **module** is `@Global()`. Exempt: a global **module** a **library** ships, such as a logger's, that no **module** but the root's imports.

## Why

A global module's providers reach every module unannounced, so a module's imports no longer show what it depends on; a library's, imported by the root alone, is a registration the root shows, as a logger is.

It builds on `container-holds-only-registrations-the-root-declares`.

## Examples

```ts title="Avoid"
@Global()
@Module({
  providers: [{ provide: CLOCK, useClass: SystemClockAdapter }],
  exports: [CLOCK],
})
export class ClockModule {}
```

```ts title="Prefer"
@Module({
  providers: [{ provide: CLOCK, useClass: SystemClockAdapter }],
  exports: [CLOCK],
})
export class ClockModule {}

// src/root/root.module.ts
@Module({ imports: [OrdersModule.register({ imports: [ClockModule, OrdersAdaptersModule] })] })
export class RootModule {}
```
