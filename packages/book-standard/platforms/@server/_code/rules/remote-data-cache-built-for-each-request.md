---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: remote-data-cache
with:
- remote-data
tightens: null
---

Every **request** a **server** renders builds its own **remote-data cache**,
never one built once and shared across **requests**.

## Why

A cache shared across requests holds one user's remote data when it renders the next user's page,
so it serves them data they may not see.

## Examples

```tsx title="Avoid"
// src/root/render-page.tsx
export const createRenderPage =
  (cache: RemoteDataCache) =>
  (url: string): string =>
    renderToString(<App cache={cache} url={url} />);
```

```tsx title="Prefer"
// src/root/render-page.tsx
export const renderPage = (url: string): string =>
  renderToString(<App cache={createRemoteDataCache()} url={url} />);
```
