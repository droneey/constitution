---
level: must
fact-type: value-built-by-code
about: {role: builder, concept: route}
with: []
tightens: null
---

The root **route** builds the **document** and mounts the root's providers. It renders `<Scripts/>` and mounts the providers of ${parameter.composition-root}/.

## Why

A document or a provider mounted outside the root is a concrete choice the root does not show, and a screen may run outside the providers it needs.

It builds on `composition-root-assembles-the-program`.

## Examples

```tsx title="Avoid"
// src/client.tsx
hydrateRoot(
  document,
  <Providers>
    <StartClient />
  </Providers>,
);
```

```tsx title="Prefer"
// src/root/routes/__root.tsx
const RootDocument = ({ children }: { children: ReactNode }): ReactElement => (
  <html lang="en">
    <head>
      <HeadContent />
    </head>
    <body>
      <Providers>{children}</Providers>
      <Scripts />
    </body>
  </html>
);

export const Route = createRootRouteWithContext<RouterContext>()({ shellComponent: RootDocument });
```
