---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: host-setting}
with: []
tightens: null
---

Every **setting its host hands** the **program** enters it only through its **configuration declaration**, read only by its declared **names**.

## Why

A setting read past the declaration, by a name nobody declared, escapes every check and every reader looking for what the program reads, so a typo in its name or its value goes unseen.

## Examples

```pseudo title="Avoid"
# infrastructure/config
let Config = {
  smtpHost: Host,
}

function parseConfig(env)
  let config = parse(Config, env)

  return { ...config, smtpPort: toInteger(env("SMTP_PORT")) }  # a name the declaration never names
```

```pseudo title="Prefer"
# infrastructure/config
let Config = {
  smtpHost: Host,
  smtpPort: Port,
}

function parseConfig(env)
  return parse(Config, env)
```
