---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: configuration}
with: []
tightens: null
---

Every HTML **document** and the runtime **configuration** are served `no-cache`.

## Why

A browser that keeps a stale document loads a release that no longer exists, and one that keeps a stale configuration runs with settings that no longer hold.

It builds on `fixed-name-file-revalidated-on-every-use`.

## Examples

```ts title="Avoid"
export const Route = createRootRouteWithContext<RouterContext>()({
  headers: () => ({ 'Cache-Control': 'public, max-age=600' }),
});
```

```ts title="Prefer"
export const Route = createRootRouteWithContext<RouterContext>()({
  headers: () => ({ 'Cache-Control': 'no-cache' }),
});
```
