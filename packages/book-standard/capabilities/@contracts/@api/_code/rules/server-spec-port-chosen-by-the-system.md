---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: spec}
with: []
tightens: test-runs-in-a-sandbox
---

Every **spec** that starts a server has it listen on a loopback endpoint the system chooses. The **spec** never picks that endpoint itself.

## Why

A spec that listens on an endpoint of its own choosing collides with another run's, and fails at random when specs run side by side.

## Examples

```pseudo title="Avoid"
let server = startServer(createOrdersApi(fakeAdapters), {
  host: loopback,
  port: 8080,
})
let ordersUrl = "http://127.0.0.1:8080"
```

```pseudo title="Prefer"
let server = startServer(createOrdersApi(fakeAdapters), {
  host: loopback,
  port: 0,
})
let ordersUrl = server.address
```
