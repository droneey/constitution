---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reached
  concept: host-setting
with: []
tightens: null
---

Every **setting its host hands** the **program** enters it only through its
**configuration declaration**, read only by its declared **names**.
A missing or malformed one fails the start of the **work** that needs it,
before that **work** begins: a **setting** is missing when the **work** needs it,
its **host** hands it none and its **declaration** gives it no default,
and such **work** is the **program**, a **subcommand** or the part that reads it.
A key that a settings **file** read for the **program** holds and its **declaration** does not name,
a misspelt one among them, fails its start.

## Why

A setting read past the declaration escapes every check,
and one checked where it is first used fails in the middle of a request,
long after the deployment that broke it — fail fast.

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
