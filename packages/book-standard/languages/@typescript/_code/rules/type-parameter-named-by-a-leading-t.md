---
level: must
fact-type: name-opens-with-word
about: {role: name, concept: name}
with: []
tightens: null
---

Every **type** **parameter**'s **name** is `T`, or `T` followed by its role in PascalCase, such as `TItem`.

## Why

A type parameter without its `T` shadows a concrete type of the same name unseen, so a reader takes the parameter for the type it hides.

## Examples

```ts title="Avoid"
export type Page<Product> = {  // hides the Product type
  readonly items: readonly Product[];
  readonly nextCursor?: Cursor;
};
```

```ts title="Prefer"
export type Page<TItem> = {
  readonly items: readonly TItem[];
  readonly nextCursor?: Cursor;
};
```
