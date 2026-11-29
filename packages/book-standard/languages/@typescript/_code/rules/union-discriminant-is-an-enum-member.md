---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referent, concept: set-member}
with: []
tightens: closed-name-reached-by-its-name
---

In a **typed file**, every union's discriminant is a **member** of the **enum** that names its kinds. Exempt: a **type** that describes another party's data, whose discriminant is that party's **literal**.

## Why

A discriminant written as a literal repeats the kind at every member and every branch, so a kind renamed or added is changed in some places and missed in others, and no branch is checked against the set of kinds.

## Examples

```ts title="Avoid"
export type PaymentResult =
  | { readonly kind: 'captured'; readonly chargeId: ChargeId }
  | { readonly kind: 'declined'; readonly reason: DeclineReason };
```

```ts title="Prefer"
export enum PaymentResultKind {
  Captured = 'captured',
  Declined = 'declined',
}

export type PaymentResult =
  | { readonly kind: PaymentResultKind.Captured; readonly chargeId: ChargeId }
  | { readonly kind: PaymentResultKind.Declined; readonly reason: DeclineReason };
```
