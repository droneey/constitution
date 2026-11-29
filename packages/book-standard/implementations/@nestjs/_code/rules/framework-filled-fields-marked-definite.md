---
level: must
fact-type: code-declares-declaration
about: {role: declaration, concept: type-member}
with: []
tightens: null
---

Every **member of a type** is marked definite, or optional where it may be absent, and has no initializer, where the **framework** fills it. Such a field, of a body, a query or the parameters of a **request**, is written `name!: string`, a definite assignment assertion, which is no non-null assertion, or `name?: string` when it may be absent.

## Why

The framework assigns these fields after it builds the object, so `strictPropertyInitialization` refuses them unmarked; `!` says so, and the compiler still refuses any other field left unset.

It builds on `compiler-strict-options-set`.

## Examples

```ts title="Avoid"
export class PlaceOrderBody {
  @IsString()
  cartId: string = '';

  @IsString()
  couponCode: string = '';
}
```

```ts title="Prefer"
export class PlaceOrderBody {
  @IsString()
  cartId!: string;

  @IsOptional()
  @IsString()
  couponCode?: string;
}
```
