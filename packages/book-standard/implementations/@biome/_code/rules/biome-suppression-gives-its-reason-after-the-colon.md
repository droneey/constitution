---
level: must
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: suppression}
with: []
tightens: suppression-states-its-reason
---

Every Biome **suppression** states its **reason** after its colon.

## Why

A reason after the colon stands on the suppression's own line, where a reviewer judges the exception, while one in a comment of its own is left behind when the suppression moves or goes.

## Examples

```ts title="Avoid"
// The body is one table the function returns.
// biome-ignore lint/complexity/noExcessiveLinesPerFunction: <explanation>
export const getStatusLabels = (): Readonly<Record<OrderStatus, string>> => ({
  [OrderStatus.Placed]: 'Placed',
  // …one row for each of the statuses
});
```

```ts title="Prefer"
// biome-ignore lint/complexity/noExcessiveLinesPerFunction: the body is one table the function returns
export const getStatusLabels = (): Readonly<Record<OrderStatus, string>> => ({
  [OrderStatus.Placed]: 'Placed',
  // …one row for each of the statuses
});
```
