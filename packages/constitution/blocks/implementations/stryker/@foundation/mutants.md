# Mutants

> Governs the mutants the configuration leaves out, the code Stryker cannot mutate, how an equivalent mutant is marked and the runs it caches.

## General

### text-for-a-person-left-out-on-its-line → every-mutant-killed · MUST

A mutant of text only a person reads is left out on its line by `// Stryker disable next-line StringLiteral: <reason>`. Such text is the message a call to an error's constructor or a log call takes. No mutator is left out of the whole run by `excludedMutations`.

#### Why

A caller relies on no text only a person reads, so a case written to kill such a mutant proves no plausible bug; Stryker leaves out no kind of mutant narrower than a mutator, a file or a line, and a mutator left out of the run drops the mutants of every string a caller does rely on, such as a key or a path, so the gate passes them unmeasured.

#### Examples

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

### logic-kept-out-of-as-const → every-mutant-killed · MUST

An `as const` literal holds no logic. It holds only values written out and names: a function, a call or any other expression that computes is defined outside it and named inside.

#### Why

Stryker skips the whole of an `as` expression, so logic inside one is never mutated and passes the gate unmeasured.

#### Examples

```ts title="Avoid"
export const shippingRates = {
  standard: 499,
  express: Math.round(499 * 1.8),
  isFree: (total: number) => total >= 5000,
} as const;
```

```ts title="Prefer"
const isFreeShipping = (totalCents: number): boolean => totalCents >= freeShippingFromCents;

export const shippingRates = {
  standardCents: 499,
  expressCents: 899,
  isFree: isFreeShipping,
} as const;
```

### incremental-mode-left-off → every-mutant-killed · MUST

No run of Stryker is incremental. `incremental` stays at Stryker's default, off.

#### Why

With no spec reported per mutant, a result cached from an earlier run can hide a survivor the change made.

#### Examples

```json title="Avoid"
{
  "testRunner": "command",
  "incremental": true,
  "incrementalFile": ".stryker-tmp/incremental.json"
}
```

```json title="Prefer"
{
  "testRunner": "command"
}
```

## Suppressions

### equivalent-mutant-marked-on-its-line → suppression-silences-one-finding · MUST

Every equivalent mutant is marked on its line by `// Stryker disable next-line <mutator>`. The mark never names `all`.

#### Why

A disable without `next-line` holds to the end of the file, and `all` silences every mutator.

#### Examples

```ts title="Avoid"
// Stryker disable all: at maxQuantity both branches return maxQuantity.
export const clampQuantity = (quantity: number): number =>
  quantity >= maxQuantity ? maxQuantity : Math.max(1, quantity);
// Stryker restore all
```

```ts title="Prefer"
export const clampQuantity = (quantity: number): number =>
  // Stryker disable next-line EqualityOperator: at maxQuantity both branches return maxQuantity.
  quantity >= maxQuantity ? maxQuantity : Math.max(1, quantity);
```

### stryker-disable-gives-its-reason-after-the-colon → suppression-states-its-reason · MUST

Every mark of an equivalent mutant states its reason after its colon, as `// Stryker disable next-line <mutator>: <reason>`.

#### Why

A mark without its reason cannot be judged by its next reader, who cannot tell whether the mutant is still equivalent, so it is kept for ever or removed blind.

#### Examples

```ts title="Avoid"
export const clampQuantity = (quantity: number): number =>
  // Stryker disable next-line EqualityOperator
  quantity >= maxQuantity ? maxQuantity : Math.max(1, quantity);
```

```ts title="Prefer"
export const clampQuantity = (quantity: number): number =>
  // Stryker disable next-line EqualityOperator: at maxQuantity both branches return maxQuantity.
  quantity >= maxQuantity ? maxQuantity : Math.max(1, quantity);
```
