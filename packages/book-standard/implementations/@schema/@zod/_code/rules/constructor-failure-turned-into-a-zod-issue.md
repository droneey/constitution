---
level: must
fact-type: function-fails-with-failure
about: {role: failure, concept: failure}
with: []
tightens: check-failure-reported-as-a-parse-problem
---

Every **failure** of a **value**'s constructor inside a zod **schema** becomes an issue of the **parse**, never a throw. The transform that calls the constructor adds the **failure** to its context's issues.

## Why

A transform that throws escapes `safeParse`, which then reports none of the input's issues and hands its caller an exception instead of a result.

## Examples

```ts title="Avoid"
const skuSchema = z.string().transform((value) => createSku(value));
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
