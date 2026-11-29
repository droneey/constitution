---
level: should
fact-type: occurrence-makes-artefact
about: {role: occurrence, concept: failure}
with: []
tightens: null
---

Every new kind of **failure** a production sample shows becomes an **eval case** of its **model task**.

## Why

A failure found in production and left out of the eval comes back with the next change of prompt or model, and nothing catches it.

## Examples

```text title="Avoid"
2026-10-14  sample: "charged in USD though I picked EUR"
            routed to shipping
2026-10-15  prompt v15 fixes it, ticket closed
```

```text title="Prefer"
2026-10-14  sample: "charged in USD though I picked EUR"
            routed to shipping
2026-10-15  case added to triage-ticket eval
            expects billing
2026-10-15  prompt v15 passes the eval with it
```
