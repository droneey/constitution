---
level: must
fact-type: parse-reads-shape
about: {role: shape, concept: shape}
with: []
tightens: other-partys-shape-parsed-tolerantly
---

Every **shape** another party owns, such as a vendor's response, is parsed with `z.looseObject` or `z.object`, never with `z.strictObject`.

## Why

`z.strictObject` over another party's shape fails on the first field that party adds, though nothing the program reads changed.

## Examples

```ts title="Avoid"
// src/features/payments/infrastructure/stripe/dtos/charge.dto.ts
export const chargeDtoSchema = z.strictObject({
  id: z.string(),
  amount: z.int(),
  status: z.string(),
});
```

```ts title="Prefer"
// src/features/payments/infrastructure/stripe/dtos/charge.dto.ts
export const chargeDtoSchema = z.looseObject({
  id: z.string(),
  amount: z.int(),
  status: z.string(),
});
```
