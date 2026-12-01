---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: remote-data
with:
- remote-data
tightens: null
---

Every **device program** works offline first, serving the **remote data** it has cached while offline, even after a restart. It shows its **user** the **time** each piece was fetched.

## Why

A device goes offline often, and a value served from the cache looks as fresh as one just fetched — offline first.

## Examples

```tsx title="Avoid"
const queryClient = new QueryClient(); // the cache dies with the process

export const App = (): ReactElement => (
  <QueryClientProvider client={queryClient}>
    <OrdersScreen />
  </QueryClientProvider>
);
```

```tsx title="Prefer"
const queryClient = new QueryClient({
  // Why: a query dropped from memory is dropped from the persisted cache too
  defaultOptions: { queries: { gcTime: 24 * 60 * 60 * 1000 } },
});
const persister = createAsyncStoragePersister({ storage: AsyncStorage });

export const App = (): ReactElement => (
  <PersistQueryClientProvider client={queryClient} persistOptions={{ persister }}>
    <OrdersScreen />
  </PersistQueryClientProvider>
);
```
