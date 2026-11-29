---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: router}
with: []
tightens: null
---

The **router** alone writes the head. The root renders `<HeadContent/>`, which renders the head's **elements** from the **routes**' `head`; no **component** renders `<title>`, `<meta>` or `<link>` itself.

## Why

The router changes the head with the route, so an element a component renders would fight it on every navigation.

It builds on `browser-resources-have-one-writer`.

## Examples

```tsx title="Avoid"
const RootLayout = (): ReactElement => (
  <>
    <title>{t`Shop`}</title>
    <Outlet />
  </>
);
```

```tsx title="Prefer"
const RootLayout = (): ReactElement => (
  <>
    <HeadContent />
    <Outlet />
  </>
);
```
