---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: mutant
with: []
tightens: null
---

Every Stryker exclusion is narrow and states its **reason** after the colon, as `// Stryker disable next-line <mutator>: <reason>`. A **mutant** of text only a **person** reads is left out on its line, a **messages file** by a `!` pattern of `mutate`, and no mutator by `excludedMutations`. No `as const` **literal** in **production code** holds logic.

## Why

A reason elsewhere is no Stryker reason, a run-wide exclusion drops mutants callers rely on, and Stryker skips `as` expressions whole — StrykerJS.

## Examples

```json title="Avoid"
{
  "mutate": [
    "src/**/*.ts"
  ],
  "mutator": {
    "excludedMutations": [
      "StringLiteral"
    ]
  }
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

```ts title="Avoid"
export const shippingRates = {
  standard: 499,
  express: Math.round(499 * 1.8),
  checkIsFree: (total: number) => total >= 5000,
} as const;
```

```ts title="Prefer"
const checkHasFreeShipping = (totalCents: number): boolean => totalCents >= freeShippingFromCents;

export const shippingRates = {
  standardCents: 499,
  expressCents: 899,
  checkIsFree: checkHasFreeShipping,
} as const;
```
