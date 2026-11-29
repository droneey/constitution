---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: server}
with: [http]
tightens: null
---

Behind a proxy or a load balancer, every **server** keeps idle **connections**, such as those that carry **HTTP requests**, open longer than what stands in front of it does.

## Why

A proxy that sends a request down a connection the server has just closed gets a reset, and its caller an error for a request nobody served.

## Examples

```ts title="Avoid"
// src/root/listeners.ts
export const createApiServer = (handler: RequestListener): Server => {
  const server = createServer(handler);

  server.keepAliveTimeout = 30_000;   // the load balancer keeps idle connections for 60 s
  return server;
};
```

```ts title="Prefer"
// src/root/listeners.ts
export const createApiServer = (handler: RequestListener, proxyIdleTimeoutMs: number): Server => {
  const server = createServer(handler);

  server.keepAliveTimeout = proxyIdleTimeoutMs + keepAliveMarginMs;
  return server;
};
```
