---
level: must
fact-type: call-carries-value
about: {role: call, concept: call}
with: []
tightens: null
---

Every **call** a **React effect** started is aborted by the effect's cleanup, so only the latest response lands.

## Why

A call left running past its cleanup answers late, and its response overwrites the newer one the effect asked for next.

## Examples

```ts title="Avoid"
useEffect(() => {
  void searchProducts({ query }).then(setResults);
}, [query, searchProducts]);
```

```ts title="Prefer"
useEffect(() => {
  const controller = new AbortController();

  void searchProducts({ query }, { signal: controller.signal }).then(setResults, ignoreAbort);

  return () => controller.abort();
}, [query, searchProducts]);
```
