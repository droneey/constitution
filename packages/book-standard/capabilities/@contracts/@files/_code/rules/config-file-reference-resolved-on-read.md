---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: secret-reference}
with: []
tightens: null
---

Every **secret reference** the **config file** makes is resolved when the **file** is read, never at its first use.

## Why

A secret reference resolved at its first use fails mid-run after part of the work is done — fail fast.

## Examples

```pseudo title="Avoid"
function readConfig(path)
  return exportConfigSchema.parse(readFile(path))

function exportOrders(config, context)
  call writeExport(config.target, context)
  let token = resolveSecret(config.upload.token)

  call upload(config.target, token, context)
```

```pseudo title="Prefer"
function readConfig(path)
  let config = exportConfigSchema.parse(readFile(path))

  return config with {
    upload: { token: resolveSecret(config.upload.token) },
  }

function exportOrders(config, context)
  call writeExport(config.target, context)
  call upload(config.target, config.upload.token, context)
```
