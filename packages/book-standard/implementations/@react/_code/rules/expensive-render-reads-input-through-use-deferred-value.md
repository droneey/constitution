---
level: should
fact-type: call-carries-value
about: {role: call, concept: render}
with: []
tightens: null
---

Every expensive **render** that input drives reads that input through `useDeferredValue`.

## Why

An expensive render run on every keystroke holds the input still, so what the person types lags behind their keys.

It builds on `long-work-never-blocks-input`.

## Examples

```tsx title="Avoid"
export const ProductSearch = ({ products }: ProductSearchProps): ReactElement => {
  const [query, setQuery] = useState('');

  return (
    <>
      <SearchField value={query} onValueChange={setQuery} />
      <ProductGrid products={filterProducts(products, query)} />
    </>
  );
};
```

```tsx title="Prefer"
export const ProductSearch = ({ products }: ProductSearchProps): ReactElement => {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  return (
    <>
      <SearchField value={query} onValueChange={setQuery} />
      <ProductGrid products={filterProducts(products, deferredQuery)} />
    </>
  );
};
```
