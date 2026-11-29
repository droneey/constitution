---
level: must
fact-type: artefact-copies-artefact
about: {role: copy, concept: schema}
with: []
tightens: schema-derived-from-its-type
---

Every **schema** over one of the **program**'s **types** is held to that **type** exactly. A type-level test that the **schema**'s **output** and the **type** are each assignable to the other holds it, or `z.ZodType<Model>` where one-way assignability is enough, and an **enum**'s **schema** is `z.enum` over the **program**'s **enum** itself.

## Why

A schema stricter than its type locks out values the program means, and a looser one lets in values the type rules out; only a test both ways fails on either.

## Examples

```ts title="Avoid"
const orderStatusSchema = z.enum(['placed', 'paid', 'shipped']);

const orderLineSchema = z.strictObject({
  sku: skuSchema,
  quantity: z.int().positive(),
});
```

```ts title="Prefer"
const orderStatusSchema = z.enum(OrderStatus);

const orderLineSchema: z.ZodType<OrderLine> = z.strictObject({
  sku: skuSchema,
  quantity: z.int().positive(),
});
```
