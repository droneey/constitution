---
level: should
fact-type: function-returns-value
about: {role: function, concept: query}
with: []
tightens: null
---

Every **query** driven by typing keeps its previous result as its placeholder, by `placeholderData: keepPreviousData`.

## Why

A blank list between keystrokes flickers, and the user loses the results they were reading.

It builds on `loading-never-replaces-shown-content`.

## Examples

```ts title="Avoid"
export const buildProductSearchQueryOptions = (searchProducts: SearchProducts, query: string) =>
  queryOptions({
    queryKey: productKeys.search(query),
    queryFn: ({ signal }) => searchProducts({ query }, { signal }),
  });
```

```ts title="Prefer"
export const buildProductSearchQueryOptions = (searchProducts: SearchProducts, query: string) =>
  queryOptions({
    queryKey: productKeys.search(query),
    queryFn: ({ signal }) => searchProducts({ query }, { signal }),
    placeholderData: keepPreviousData,
  });
```
