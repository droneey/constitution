---
level: must
fact-type: occurrence-has-measure
about: {role: occurrence, concept: http-request}
with: []
tightens: null
---

The server reads every **HTTP request** within a time bound, and closes a **connection** past it. It bounds how long it waits for an **HTTP request**'s headers, for its **message body** and on an idle **connection**.

## Why

A caller that sends a byte at a time otherwise holds a connection for ever, and a few hundred of them take the server down.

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
