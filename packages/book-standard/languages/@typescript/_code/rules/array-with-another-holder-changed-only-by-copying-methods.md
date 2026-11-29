---
level: must
fact-type: function-changes-runtime-entity
about: {role: changed, concept: array}
with: []
tightens: value-immutable-by-default
---

Every **array** with another holder, one the **code** received or handed on, is changed only by copying it. It is changed through the copying **methods**, such as `toSorted`, `toReversed`, `toSpliced` and `with`, or a spread, never by `sort`, `reverse`, `splice` or an assignment to an index.

## Why

The mutating methods change the array in place for every holder of it, so a sort for one screen reorders the data another reads.

## Examples

```ts title="Avoid"
export const sortByPriceAscending = (products: Product[]): Product[] =>
  products.sort((left, right) => Money.compare(left.price, right.price));
```

```ts title="Prefer"
export const sortByPriceAscending = (products: readonly Product[]): Product[] =>
  products.toSorted((left, right) => Money.compare(left.price, right.price));
```
