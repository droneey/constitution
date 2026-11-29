---
level: should
fact-type: artefact-carries-mark
about: {role: artefact, concept: code}
with: []
tightens: retired-code-marked-deprecated
---

All **code** kept only for its old callers carries a **JSDoc** `@deprecated` tag.

## Why

A mark in any other form is not shown at the uses, so a new caller builds on the code without seeing that it is going.

## Examples

```ts title="Avoid"
// Deprecated: use Money.create; kept for the mobile app 4.x.
export const createMoneyFromCents = (cents: bigint): Money => Money.create({ amount: cents, currency: Currency.Eur });
```

```ts title="Prefer"
/** @deprecated Use `Money.create`; kept for the mobile app 4.x. */
export const createMoneyFromCents = (cents: bigint): Money => Money.create({ amount: cents, currency: Currency.Eur });
```
