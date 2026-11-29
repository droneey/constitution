---
level: must
fact-type: code-releases-resource
about: {role: releaser, concept: service-worker}
with: []
tightens: null
---

Every **service worker** that activates deletes the caches that its older versions filled.

## Why

Caches left by old versions only grow, fill the origin's quota and push out the data the program still needs.

## Examples

```ts title="Avoid"
// src/sw.ts
const cacheName = `shop-${release}`;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(releaseFiles)));
}); // every older shop-* cache stays
```

```ts title="Prefer"
// src/sw.ts
const cacheName = `shop-${release}`;

const deleteOlderCaches = async (): Promise<void> => {
  const names = await caches.keys();
  const older = names.filter((name) => name.startsWith("shop-") && name !== cacheName);
  await Promise.all(older.map((name) => caches.delete(name)));
};

self.addEventListener("activate", (event) => {
  event.waitUntil(deleteOlderCaches());
});
```
