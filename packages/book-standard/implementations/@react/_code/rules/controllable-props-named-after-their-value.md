---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: prop}
with: []
tightens: null
---

Every **controllable value**'s **props** are named after it: the **value** is `<name>`, its initial **value** `default<Name>`, and its change callback is the **event callback** of the **value**'s change.

## Why

A component that names the three its own way is learned apart from the primitive library and the platform's elements around it, which all use these names.

It builds on `stateful-component-controllable-or-not`.

## Examples

```tsx title="Avoid"
type QuantityPickerProps = {
  current?: number;
  initial?: number;
  onUpdate?: (quantity: number) => void;
};
```

```tsx title="Prefer"
type QuantityPickerProps = {
  quantity?: number;
  defaultQuantity?: number;
  onQuantityChange?: (quantity: number) => void;
};
```
