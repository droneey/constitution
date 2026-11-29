---
level: should
fact-type: function-takes-parameter
about: {role: value, concept: controllable-value}
with: []
tightens: null
---

Every **controllable value**'s three **props**, the **value**, its initial **value** and its change callback, are taken by one **component**.

## Why

A component that splits the three over a pair is learned apart from the primitive library and the platform's elements around it, which each take all three.

It builds on `stateful-component-controllable-or-not`.

## Examples

```tsx title="Avoid"
type QuantityPickerProps = { quantity: number; onQuantityChange: (quantity: number) => void };
type UncontrolledQuantityPickerProps = { defaultQuantity?: number };
```

```tsx title="Prefer"
type QuantityPickerProps = {
  quantity?: number;
  defaultQuantity?: number;
  onQuantityChange?: (quantity: number) => void;
};
```
