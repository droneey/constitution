---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: agents-context
with: []
tightens: null
---

Every **agent's context** is kept free of every **secret**.

## Why

Whatever enters the context can leave it (in a log, a message, an injected request) so a secret the agent never saw is one it cannot leak.

## Examples

```text title="Avoid"
Agent:  The test log printed PAYMENTS_KEY;
        it is set, so the 401 comes from
        elsewhere. Looking further.
```

```text title="Prefer"
Agent:  The test log printed PAYMENTS_KEY
        into my context, so it counts as
        leaked: rotate it before we go on.
```
