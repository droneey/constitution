---
level: should
fact-type: code-uses-value
about: {role: value, concept: screen-address}
with: []
tightens: unknown-address-shows-the-not-found-screen
---

The root **route** declares the not-found **component**, which shows a **screen address** no **route** matches.

## Why

The router shows the not-found component of the nearest route above an unmatched address that declares one, so without one on the root an address outside every such route meets the router's bare default.

## Examples

```tsx title="Avoid"
export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
});
```

```tsx title="Prefer"
export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundScreen,
});
```
