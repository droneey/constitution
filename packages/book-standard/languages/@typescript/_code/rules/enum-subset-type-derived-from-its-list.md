---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: enum-subset}
with: []
tightens: declared-values-never-typed-again
---

In a **typed file**, every listed **enum subset**'s **type** is derived from its list, never written again as a union. It is `(typeof <list>)[number]`.

## Why

A subset typed apart from its list is a second copy of it, so a member added to one is missing from the other — a single source of truth.

## Examples

```ts title="Avoid"
export const CANCELLABLE_STATUSES = [OrderStatus.Placed, OrderStatus.Paid] as const;

export type CancellableStatus = OrderStatus.Placed | OrderStatus.Paid;
```

```ts title="Prefer"
export const CANCELLABLE_STATUSES = [OrderStatus.Placed, OrderStatus.Paid] as const;

export type CancellableStatus = (typeof CANCELLABLE_STATUSES)[number];
```
