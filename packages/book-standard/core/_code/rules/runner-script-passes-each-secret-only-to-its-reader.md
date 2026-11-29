---
level: must
fact-type: process-receives-value
about: {role: value, concept: secret}
with: []
tightens: null
---

Every **secret** that a script which only runs other **programs** receives is passed on only to the **program** that reads it.

## Why

A script that runs several programs passes on what its caller built for them, and a secret it hands to every one of them reaches each one's children and what each prints — least privilege.

## Examples

```pseudo title="Avoid"
# scripts/release
call run("build", env: caller.environment)
call run("publish", env: caller.environment)
```

```pseudo title="Prefer"
# scripts/release
call run("build", env: without(caller.environment, "REGISTRY_TOKEN"))
call run("publish", env: caller.environment)
```
