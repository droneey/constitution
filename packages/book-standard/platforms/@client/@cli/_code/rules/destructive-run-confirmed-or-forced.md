---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: run
with: []
tightens: null
---

Every **run** that would destroy what its arguments do not name, or what it cannot restore, waits for its **user**'s confirmation. Before it asks or refuses, it lists each item it holds back with that item's current content or value. It goes ahead only once its **user** confirms it at a **prompt**, and a **run** that cannot prompt, such as one with no terminal, refuses with a non-zero **exit code** whose message names `--force`. Every **run** that changes many things at once, or anything it cannot restore, offers `--dry-run`, or a read-only sibling **command** such as `plan` or `check`, which shows what it would do and changes nothing. Exempt: from the first three sentences, a **run** given `--force`, its confirmation in advance, and the destruction of what the **program** itself generated, marks as generated and can rebuild from its inputs, or of a **file** whose current content is committed to version control.

## Why

A typo or an unattended agent otherwise destroys what nobody meant, a confirmation of what one cannot see is given blind, and a run whose reach can only be learned by starting it is learned from the damage. A sync tool's rewrite of its own output, or of a committed file, is undone by regenerating or by version control, so asking each time only trains its user to pass `--force` — fail-safe defaults.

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
