---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: code}
with: []
tightens: null
---

While no other active **chapter** gives the **document**'s head another writer, every `<title>`, `<meta>` and `<link>` reaches it only as an **element** React hoists, never written by a **library** that writes the head itself or by a **React effect**.

## Why

A library or an effect is a second writer of the head, and it and React overwrite each other on every render.

It builds on `browser-resources-have-one-writer`.

## Examples

```tsx title="Avoid"
export const ProductScreen = ({ product }: ProductScreenProps): ReactElement => {
  useEffect(() => {
    document.title = product.name;
  }, [product.name]);

  return <ProductDetails product={product} />;
};
```

```tsx title="Prefer"
export const ProductScreen = ({ product }: ProductScreenProps): ReactElement => (
  <>
    <title>{product.name}</title>
    <meta name="description" content={product.summary} />
    <ProductDetails product={product} />
  </>
);
```
