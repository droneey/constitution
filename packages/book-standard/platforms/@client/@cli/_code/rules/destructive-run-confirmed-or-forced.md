---
level: must
fact-type: occurrence-precedes-occurrence
about: {role: later, concept: run}
with: []
tightens: null
---

Every **run** that would destroy what its arguments do not name, or what it cannot restore, goes ahead only once confirmed. Its **user** confirms it at a **prompt**. Exempt: a **run** given `--force`, its **confirmation** in advance.

## Why

A typo, or an agent running the program unattended, otherwise destroys what nobody meant to — fail-safe defaults.

## Examples

```ts title="Avoid"
const orders = await listCancelledOrders(input, context);

await purgeOrders({ orderIds: orders.map(Order.getId) }, context); // gone without a question
return ExitCode.Success;
```

```ts title="Prefer"
const orders = await listCancelledOrders(input, context);
stderr.write(describePurge(orders));

if (values.force !== true) {
  if (!canPrompt) {
    throw new MissingAnswerError("--force");
  }
  if (!(await prompt.confirm("Delete them?"))) {
    return ExitCode.Failure;
  }
}

await purgeOrders({ orderIds: orders.map(Order.getId) }, context);
return ExitCode.Success;
```
