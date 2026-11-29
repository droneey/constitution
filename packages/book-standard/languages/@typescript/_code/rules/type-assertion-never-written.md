---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: code}
with: []
tightens: narrowing-proves-all-it-claims
---

No **type** assertion is written: no `as`, no `<T>value` and no `!` non-null assertion. A **type** that a check proves and the compiler cannot infer, a **brand**'s among them, is given by a **type** **predicate** or an assertion **function** that runs that check. Exempt: `as const`, which narrows a **literal** to what it spells.

## Why

An assertion claims a type no check proved and the compiler believes it, so the failure surfaces later, far from the line that claimed it, while a type predicate ties the claim to the check that makes it.

## Examples

```ts title="Avoid"
export const Sku = {
  /** @throws {InvalidSkuError} when the value is no SKU */
  create: (value: string): Sku => {
    if (!SKU_PATTERN.test(value)) {
      throw new InvalidSkuError(value);
    }
    return value as Sku;
  },
};
```

```ts title="Prefer"
const matchesSku = (value: string): value is Sku => SKU_PATTERN.test(value);

export const Sku = {
  /** @throws {InvalidSkuError} when the value is no SKU */
  create: (value: string): Sku => {
    if (!matchesSku(value)) {
      throw new InvalidSkuError(value);
    }
    return value;
  },
};
```
