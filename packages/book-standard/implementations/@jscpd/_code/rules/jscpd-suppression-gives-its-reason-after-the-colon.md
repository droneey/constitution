---
level: must
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: suppression}
with: []
tightens: suppression-states-its-reason
---

Every jscpd **suppression** states its **reason** after a colon on its opening marker, as `jscpd:ignore-start: <reason>`.

## Why

A reason on the marker's own line stays with the span it opens, where a reviewer judges the exception, and jscpd reads the marker with its reason as it reads the bare one.

## Examples

```ts title="Avoid"
// Billing's fields change with the tax authority's rules, shipping's with the carrier's.
// jscpd:ignore-start
export const billingAddressLimits = [
  { name: 'street', minLength: 1, maxLength: 120 },
  { name: 'city', minLength: 1, maxLength: 80 },
] as const;
// jscpd:ignore-end
```

```ts title="Prefer"
// jscpd:ignore-start: billing's fields change with the tax authority's rules, shipping's with the carrier's
export const billingAddressLimits = [
  { name: 'street', minLength: 1, maxLength: 120 },
  { name: 'city', minLength: 1, maxLength: 80 },
] as const;
// jscpd:ignore-end
```
