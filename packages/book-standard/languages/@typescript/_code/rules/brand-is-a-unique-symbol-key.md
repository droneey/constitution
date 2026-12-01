---
level: must
fact-type: code-lies-in-code
about:
  role: whole
  concept: branded-type
with: []
tightens: null
---

Every **branded type** is an intersection with a property keyed by the **program**'s one `declare const brand: unique symbol`, as in `string & { readonly [brand]: '<Name>' }`.

## Why

Brands written in several forms read differently in each file, and a brand keyed by a name any object literal can spell is carried by accident by an object that spells it; a unique symbol is spelled by no literal elsewhere, and never exists at run time.

## Examples

```ts title="Avoid"
// src/features/catalog/domain/product/value-objects/sku.value-object.ts
export type Sku = string & { readonly __brand: 'Sku' };
```

```ts title="Prefer"
// src/kernel/types/brand.types.ts
export declare const brand: unique symbol;

// src/features/catalog/domain/product/value-objects/sku.value-object.ts
export type Sku = string & { readonly [brand]: 'Sku' };
```
