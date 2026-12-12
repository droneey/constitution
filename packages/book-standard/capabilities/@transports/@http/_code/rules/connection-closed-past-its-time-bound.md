---
level: must
fact-type: occurrence-has-measure
about:
  role: occurrence
  concept: http-request
with: []
tightens: null
---

No caller holds a **connection** to the server past the time bound it is given.
The server reads every **HTTP request** within a time bound,
bounding how long it waits for the **HTTP request**'s headers,
for its **message body** and on an idle **connection**, and closes a **connection** past it.
Every long-lived **connection**, such as a **WebSocket** or an **event** stream,
is closed after an idle time the project sets.
One its caller writes to, such as a **WebSocket**, is idle while no frame arrives from its caller,
and one the **program** only writes to, such as an **event** stream, while it sends no **event**.

## Why

A caller that sends a byte at a time, or leaves a long-lived connection open,
otherwise holds the server's memory and its sockets for ever,
and a few hundred of them take the server down.

## Examples

```pseudo title="Avoid"
let server = new HttpServer({
  handler: routes,
})
```

```pseudo title="Prefer"
let server = new HttpServer({
  handler: routes,
  headersTimeout: 10 seconds,
  bodyTimeout: 30 seconds,
  idleTimeout: 60 seconds,
})
```
