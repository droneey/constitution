---
level: must
fact-type: branch-covers-member
about: {role: branch, concept: branch}
with: []
tightens: closed-set-branched-exhaustively
---

In a **typed file**, every **branch** over a **closed set**, an `enum` or a union's kinds, is one the compiler proves exhaustive. A `switch` that returns from every `case` of a **function** whose return **type** is declared has no `default`; any other **branch** is a `switch` whose `default` assigns the **value** to `never`, or an `if` chain that ends in that assignment.

## Why

A branch without the check to `never` takes a new member silently into no case, and nothing shows the branches that must decide on it; a `default` beside the compiler's proof is a line no member reaches, which no spec can cover.

## Examples

```ts title="Avoid"
export const getDeliveryTime = (method: ShippingMethod): Temporal.Duration => {
  switch (method) {
    case ShippingMethod.Standard:
      return Temporal.Duration.from({ days: 5 });
    case ShippingMethod.Express:
      return Temporal.Duration.from({ days: 1 });
    default:
      return Temporal.Duration.from({ days: 3 });
  }
};
```

```ts title="Prefer"
export const getDeliveryTime = (method: ShippingMethod): Temporal.Duration => {
  switch (method) {
    case ShippingMethod.Standard:
      return Temporal.Duration.from({ days: 5 });
    case ShippingMethod.Express:
      return Temporal.Duration.from({ days: 1 });
  }
};
```
