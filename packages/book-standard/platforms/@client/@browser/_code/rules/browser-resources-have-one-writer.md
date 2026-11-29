---
level: must
fact-type: code-holds-resource
about: {role: resource, concept: resource}
with: []
tightens: shared-resource-has-one-writer
---

Each **resource** the **tab** shares with the browser has one writer. Such **resources** include the **document**'s head, the URL, focus, the scroll position, the root element's classes and attributes, and the **service worker**.

## Why

Each outlives the code that writes it, so two writers overwrite each other on every navigation and the last to run wins.

## Examples

```tsx title="Avoid"
const applyStatus = (status: OrderStatus): void => {
  history.replaceState(null, "", `?status=${status}`); // writes the URL behind the router
  setStatus(status);
};
```

```tsx title="Prefer"
const [searchParams, setSearchParams] = useSearchParams();

const applyStatus = (status: OrderStatus): void => {
  setSearchParams({ status });
};
```
