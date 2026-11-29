---
level: must
fact-type: change-adopts-release
about: {role: release, concept: release}
with: []
tightens: new-release-adopted-after-a-cooldown
---

Every lock holds every new **release** to the cooldown by `exclude-newer` under `[tool.uv]`, set to `"${parameter.release-cooldown-days} days"` or longer. `exclude-newer-package` holds the **exemptions**.

## Why

A cooldown held only where updates are proposed lets a day-old release in through every lock a person runs by hand, while the resolver holds it on every lock.

## Examples

```toml title="Avoid"
[tool.uv]
no-build = true
```

```toml title="Prefer"
[tool.uv]
no-build = true
exclude-newer = "3 days"
```
