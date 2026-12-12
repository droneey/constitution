---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reacher
  concept: spec
with: []
tightens: null
---

Every **spec** that renders the **interface** renders through the **render helper**,
never mounting providers by hand.
It alone replaces the transport with captured responses,
and a **spec** that needs another **answer** hands it to the **render helper**.

## Why

Providers mounted by hand in each spec drift from the real composition and from one another,
so a spec passes over a tree the program never builds.

## Examples

```tsx title="Avoid"
// Arrange
render(
  <QueryClientProvider client={new QueryClient()}>
    <I18nProvider i18n={i18n}>
      <CartScreen cartId={cartId} />
    </I18nProvider>
  </QueryClientProvider>,
);
```

```tsx title="Prefer"
// Arrange
renderScreen(<CartScreen cartId={cartId} />);
```
