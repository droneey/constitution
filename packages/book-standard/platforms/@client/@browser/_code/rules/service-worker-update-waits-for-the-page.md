---
level: must
fact-type: code-performs-effect
about: {role: code, concept: service-worker}
with: []
tightens: null
---

Every **service worker** that replaces another takes control of a **page** already open only by a **release reload**.

## Why

A page whose worker changes under it fetches files of a release its code does not know, and a reload nobody asked for loses what its user was typing.

## Examples

```ts title="Avoid"
// src/sw.ts
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting()); // takes over pages already open
});
```

```ts title="Prefer"
// src/sw.ts
self.addEventListener("message", (event) => {
  if (event.data === WorkerMessage.ReloadAccepted) {
    event.waitUntil(self.skipWaiting());
  }
});

// src/infrastructure/release-reload.ts
export const acceptReleaseReload = (registration: ServiceWorkerRegistration): void => {
  navigator.serviceWorker.addEventListener("controllerchange", () => location.reload());
  registration.waiting?.postMessage(WorkerMessage.ReloadAccepted);
};
```
