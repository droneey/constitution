---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: router}
with: []
tightens: null
---

Every **router** is created with `defaultPreload: 'intent'`, so hovering, focusing or touching a **link** starts its **route**'s **loader**.

## Why

Without it the loader starts only on the click, and the user waits for data that could have been on its way.

## Examples

```ts title="Avoid"
export const createAppRouter = (context: RouterContext) =>
  createRouter({ routeTree, context });
```

```ts title="Prefer"
export const createAppRouter = (context: RouterContext) =>
  createRouter({ routeTree, context, defaultPreload: 'intent', defaultPreloadStaleTime: 0 });
```
