---
level: must
fact-type: code-receives-dependency
about: {role: code, concept: loader}
with: []
tightens: null
---

Every service the providers build reaches **loaders** and guards through the **router**'s context. Such services include the **use cases** and the **configuration**.

## Why

A loader that imports a service reaches another instance than the screens use, and a spec cannot replace it without patching the import; through the context, one place hands every service to both.

It builds on `unit-handed-its-dependencies`.

## Examples

```tsx title="Avoid"
import { useCases } from '../../use-cases';

export const Route = createFileRoute('/orders/')({
  loader: () => queryClient.ensureQueryData(buildOrdersQueryOptions(useCases.listOrders)),
});
```

```tsx title="Prefer"
export const Route = createFileRoute('/orders/')({
  loader: ({ context: { queryClient, useCases } }) =>
    queryClient.ensureQueryData(buildOrdersQueryOptions(useCases.listOrders)),
});
```
