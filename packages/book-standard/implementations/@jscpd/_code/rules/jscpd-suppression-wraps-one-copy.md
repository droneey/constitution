---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: suppression-silences-one-finding
---

Every jscpd **suppression** wraps one **jscpd copy**'s lines alone. It is a **comment** `jscpd:ignore-start` on the line above the **jscpd copy** and a **comment** `jscpd:ignore-end` on the line below it.

## Why

Jscpd's markers name no duplicate and silence every one that overlaps the lines between them, so a span wider than the copy hides the next duplicate made beside it.

## Examples

```ts title="Avoid"
// jscpd:ignore-start: the two forms only look alike
export const shippingAddressLimits = [
  { name: 'street', minLength: 1, maxLength: 120 },
  { name: 'city', minLength: 1, maxLength: 80 },
  { name: 'postcode', minLength: 3, maxLength: 12 },
] as const;

export const billingAddressLimits = [
  { name: 'street', minLength: 1, maxLength: 120 },
  { name: 'city', minLength: 1, maxLength: 80 },
  { name: 'postcode', minLength: 3, maxLength: 12 },
] as const;
// jscpd:ignore-end
```

```ts title="Prefer"
export const shippingAddressLimits = [
  { name: 'street', minLength: 1, maxLength: 120 },
  { name: 'city', minLength: 1, maxLength: 80 },
  { name: 'postcode', minLength: 3, maxLength: 12 },
] as const;

// jscpd:ignore-start: billing's fields change with the tax authority's rules, shipping's with the carrier's
export const billingAddressLimits = [
  { name: 'street', minLength: 1, maxLength: 120 },
  { name: 'city', minLength: 1, maxLength: 80 },
  { name: 'postcode', minLength: 3, maxLength: 12 },
] as const;
// jscpd:ignore-end
```
