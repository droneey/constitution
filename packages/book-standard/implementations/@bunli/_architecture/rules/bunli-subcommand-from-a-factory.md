---
level: must
fact-type: value-built-by-code
about: {role: builder, concept: factory}
with: []
tightens: null
---

Every **subcommand** is built by its **factory** with `defineCommand`. The **factory** returns `defineCommand({ name, description, options, handler })`.

## Why

A subcommand that lacks what bunli needs fails only when it is run.

It builds on `subcommand-built-by-a-factory-the-root-calls`.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/bindings/queries/list-orders.ts
export const createListOrdersCommand = ({ listOrders, output, lastResort }: ListOrdersDependencies) => ({
  name: 'list',
  handler: () => lastResort.run(async () => output.write(formatOrders(await listOrders()))),
});
```

```ts title="Prefer"
// src/features/orders/presentation/bindings/queries/list-orders.ts
export const createListOrdersCommand = ({ listOrders, output, lastResort }: ListOrdersDependencies) =>
  defineCommand({
    name: 'list',
    description: 'List the open orders',
    options: {},
    handler: () => lastResort.run(async () => output.write(formatOrders(await listOrders()))),
  });
```
