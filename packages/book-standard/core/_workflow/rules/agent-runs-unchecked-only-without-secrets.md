---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: secret
with: []
tightens: null
---

No **secret** is on a machine where an **agent** runs without its **permission** checks. Exempt: the **agent**'s own **credential** for its model provider, the one **secret** that machine holds.

## Why

An agent with no checks does whatever the text it reads asks, so only a machine with nothing to take and nowhere to send it bounds the harm, and the one credential it cannot run without is bounded by its provider's own scope and lifetime.

## Examples

```text title="Avoid"
the developer's laptop
  agent, permission checks off
  reads  ~/.ssh, cloud credentials, .env
  reaches any host
```

```text title="Prefer"
a container made for the run
  agent, permission checks off
  holds  the repository, no
         secret
  reaches the package registry
          and the model's API
```
