---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: mutant}
with: []
tightens: surviving-mutant-left-out-with-its-reason
---

A **mutant** of **text** only a **person** reads, such as the message a **call** to an error's constructor or a log **call** takes, is left out on its line by `// Stryker disable next-line StringLiteral: <reason>`, and a **file** of messages, which holds **text** and the templates that fill it with no branch, by a `!` pattern of `mutate`. No mutator is left out of the whole **run** by `excludedMutations`.

## Why

A caller relies on no text only a person reads, so a case written to kill such a mutant proves no plausible bug; Stryker leaves out no kind of mutant narrower than a mutator, a file or a line, and a mutator left out of the run drops the mutants of every string a caller does rely on, such as a key or a path, so the gate passes them unmeasured.

## Examples

```json title="Avoid"
{
  "mutate": ["src/**/*.ts"],
  "mutator": { "excludedMutations": ["StringLiteral"] }
}
```

```ts title="Prefer"
export const findOrder = (orders: OrderStore, id: OrderId): Order => {
  const order = orders.get(id);

  if (order === undefined) {
    // Stryker disable next-line StringLiteral: the text only a person reads
    throw new OrderNotFoundError(`no order ${id}`);
  }

  return order;
};
```
