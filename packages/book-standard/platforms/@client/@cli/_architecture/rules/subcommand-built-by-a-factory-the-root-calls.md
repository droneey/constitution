---
level: should
fact-type: code-receives-dependency
about: {role: code, concept: binding-unit}
with: []
tightens: unit-handed-its-dependencies
---

Every **subcommand**'s **binding unit** is built by the **composition root** with what the **unit** needs, through a **factory** the **unit**'s **file** offers or, where the **chapter** of the **unit**'s **framework** gives it another form, through that form.

## Why

A binding unit that builds what it needs binds itself to the real adapters, so no spec can build it with fakes.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/bindings/commands/export-orders.ts
export const exportOrdersCommand = new Command("export")
  .option("--status <status>")
  .action(async (options: ExportOrdersOptions) => {
    const exportOrders = createExportOrders({ orderQueries: createPgOrderQueries(pool) });
    output.writeData(await exportOrders(parseExportOrdersInput(options), runContext()));
  });
```

```ts title="Prefer"
// src/features/orders/presentation/bindings/commands/export-orders.ts
export const createExportOrdersCommand = ({
  exportOrders,
  output,
  context,
}: ExportOrdersCommandDependencies): Command =>
  new Command("export")
    .option("--status <status>")
    .action(async (options: ExportOrdersOptions) => {
      output.writeData(await exportOrders(parseExportOrdersInput(options), context));
    });

// src/root/orders.ts
program.addCommand(createExportOrdersCommand({ exportOrders, output, context }));
```
