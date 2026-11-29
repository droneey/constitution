---
level: must
fact-type: artefact-reaches-artefact
about: {role: reacher, concept: schema}
with: []
tightens: deprecated-form-never-used
---

Every **schema** uses Zod 4's forms, never the ones Zod 4 deprecates. It writes `z.enum`, `z.strictObject` and `z.looseObject`, `A.extend(B.shape)` and a **format** such as `z.email()` on its own, never `z.nativeEnum`, `.strict()`, `.passthrough()`, `.merge()` or a **format** chained on `z.string()`.

## Why

Two spellings of one schema double what a reader must know, and a deprecated form may go in a later release; Zod keeps `.strict()` and `.passthrough()` for good, so for those the second spelling is the whole cost (zod.dev/v4/changelog).

## Examples

```ts title="Avoid"
const customerSchema = z
  .object({ email: z.string().email(), tier: z.nativeEnum(CustomerTier) })
  .merge(addressSchema)
  .strict();
```

```ts title="Prefer"
const customerSchema = z
  .strictObject({ email: z.email(), tier: z.enum(CustomerTier) })
  .extend(addressSchema.shape);
```
