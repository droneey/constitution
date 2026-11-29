---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: suppression-silences-one-finding
---

Every Biome **suppression** names one **lint rule** on one line. It is `// biome-ignore lint/<group>/<rule>`, never a group alone, `biome-ignore-all` or `biome-ignore-start`.

## Why

Biome also takes a group, a whole file and a range, which silence findings nobody meant to; only this form names one rule on one line.

## Examples

```ts title="Avoid"
// biome-ignore lint: the body is one table the function returns
export const getStatusLabels = (): Readonly<Record<OrderStatus, string>> => ({
  [OrderStatus.Placed]: 'Placed',
  [OrderStatus.Shipped]: 'Shipped',
  // …one row for each of the statuses
});
```

```ts title="Prefer"
// biome-ignore lint/complexity/noExcessiveLinesPerFunction: the body is one table the function returns
export const getStatusLabels = (): Readonly<Record<OrderStatus, string>> => ({
  [OrderStatus.Placed]: 'Placed',
  [OrderStatus.Shipped]: 'Shipped',
  // …one row for each of the statuses
});
```
