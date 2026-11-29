---
level: must
fact-type: value-built-by-code
about: {role: value, concept: value}
with: []
tightens: parsed-value-built-through-its-own-check
---

Every zod **schema** builds a **value** through the **value**'s own constructor, never through `.brand()`.

## Why

Zod's brand is a type of its own, so `.brand()` makes a second definition of the value that skips its check — a single source of truth.

## Examples

```ts title="Avoid"
const skuSchema = z.string().regex(/^[A-Z]{3}-\d{4}$/).brand<'Sku'>();
```

```ts title="Prefer"
const skuSchema = z.string().transform((value, context) => {
  try {
    return createSku(value);
  } catch (error) {
    if (!(error instanceof InvalidSkuError)) {
      throw error;
    }

    context.issues.push({ code: 'custom', message: error.code, input: value });

    return z.NEVER;
  }
});
```
