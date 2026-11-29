---
level: should
fact-type: program-holds-capability
about: {role: program, concept: server}
with: []
tightens: null
---

Every **server** serves its protocol itself, needing no web server in front of it. A proxy or a load balancer may still stand in front of it, as its **host** chooses.

## Why

A server that needs a web server in front of it runs only where that web server is configured for it, and each host configures it differently.

## Examples

```ts title="Avoid"
// src/root/listeners.ts
export const openApiListener = (server: Server): void => {
  server.listen("/run/orders/orders.sock");   // answers only through the nginx its host must configure
};
```

```ts title="Prefer"
// src/root/listeners.ts
export const openApiListener = (server: Server, port: number): void => {
  server.listen({ host: "0.0.0.0", port });
};
```
