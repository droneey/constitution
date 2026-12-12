---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: run
with: []
tightens: null
---

Every **run** that would destroy what neither the **program** can rebuild from its inputs
nor version control can restore waits for its **user**'s confirmation.
Before it asks or refuses, it lists each such item with its current content or value.
It goes ahead only once its **user** confirms it at a **prompt** or passes `--force`,
its confirmation in advance, and a **run** that cannot prompt, such as one with no terminal,
and is not given `--force` refuses with a non-zero **exit code** whose message names `--force`.

## Why

A typo or an unattended agent otherwise destroys what nobody meant,
and a confirmation of what one cannot see is given blind.
A sync tool's rewrite of its own output, or of a committed file,
is undone by regenerating or by version control,
so asking each time only trains its user to pass `--force` — fail-safe defaults.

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
