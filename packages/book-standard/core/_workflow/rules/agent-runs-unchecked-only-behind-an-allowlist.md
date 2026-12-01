---
level: must
fact-type: participant-holds-capability
about:
  role: participant
  concept: agent
with: []
tightens: null
---

While an **agent** runs without its **permission** checks, the machine it runs on reaches only an allowlist of hosts.

## Why

An agent with no checks does whatever the text it reads asks, so only a machine with nowhere to send what it reaches bounds the harm.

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
