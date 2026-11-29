---
level: must
fact-type: value-has-type
about: {role: value, concept: value}
with: []
tightens: illegal-state-unrepresentable
---

Every **call** the **interface** makes to read or write data returns a **value** of a union of the states its **operation** has. The union holds no other state, and its data is present only in the states that hold it. Exempt: a **call** that suspends to a boundary above it, which shows the waiting and the failed states.

## Why

A bag of flags allows combinations no state has, which a screen then renders — make illegal states unrepresentable.

## Examples

```pseudo title="Avoid"
type OrdersResult = {
  isLoading: Boolean,
  error: OrdersError | <absent>,
  data: Order[] | <absent>
}
```

```pseudo title="Prefer"
type OrdersResult =
  | { status: Loading }
  | { status: Failed, error: OrdersError }
  | { status: Loaded, data: Order[] }
```
