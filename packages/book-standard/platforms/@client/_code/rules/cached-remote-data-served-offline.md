---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: remote-data}
with: [remote-data]
tightens: null
---

Every piece of **remote data** a **device program** has cached is served while the device is offline, even after the **program** restarts.

## Why

A device goes offline often, on a train, underground or where the signal drops, and a program that is useless without the network fails its user each time.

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
