---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: instance
with: []
tightens: null
---

Every **instance** of a **server** keeps in its memory and on its disk only what it can lose. What it keeps there, such as a cache, a buffer or a **temporary file**, it can rebuild or abandon; a session, an upload, a **lock** that keeps its **instances** off the same **work**, a claim and the progress of **work** live in a **store** its **instances** share.

## Why

Its host replaces, moves and multiplies instances without warning, so what one instance holds is lost at its restart and unseen by its siblings.

## Examples

```ts title="Avoid"
// src/features/exports/infrastructure/memory/export-claims.adapter.ts
export const createExportClaims = (): ExportClaimsPort => {
  const running = new Set<ExportId>();   // unseen by sibling instances, lost at a restart

  return {
    claim: async (exportId) => {
      if (running.has(exportId)) return false;
      running.add(exportId);
      return true;
    },
  };
};
```

```ts title="Prefer"
// src/features/exports/infrastructure/redis/export-claims.adapter.ts
export const createExportClaims = (redis: Redis, instanceId: string): ExportClaimsPort => ({
  claim: async (exportId) =>
    (await redis.set(`export-claim:${exportId}`, instanceId, "PX", exportClaimTtlMs, "NX")) === "OK",
});
```
