---
level: should
fact-type: code-reaches-outside-system
about: {role: code, concept: reconciliation-stage}
with: []
tightens: null
---

The **reconciliation stage** that renders needs only the **config file** and the **program**'s own **files**. It never needs the **managed world** or a **tool** that acts on it.

## Why

A rendering that needs the managed world or its tools cannot be run on a machine without access to them, so a user cannot see what a config file means before reaching the managed world.

## Examples

```pseudo title="Avoid"
# sites/application/use-cases/queries/render-config.use-case
function createRenderConfig({ dnsProvider })
  return function(input, context)
    let zone = dnsProvider.findZone(input.config.domain, context)

    return input.config.records.map(record => renderRecord(record, zone.id))
```

```pseudo title="Prefer"
# sites/application/use-cases/queries/render-config.use-case
function createRenderConfig({ templates })
  return function(input, context)
    return input.config.records.map(record =>
      renderRecord(record, input.config.domain, templates))
```
