---
level: should
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: distributed-package}
with: [distribution]
tightens: runtime-floor-within-the-ecosystems-support-window
---

Every **distributed package** on a public **registry** floors its `requires-python` at the oldest minor first released within the last three years.

## Why

A public package's consumers are unknown, so a floor above the window locks out a Python they still run, and one below it claims to support, untested, a Python the ecosystem has left — SPEC 0.

## Examples

```toml title="Avoid"
[project]
name = "acme-money"
requires-python = ">=3.14"  # in late 2026, locks out 3.13
```

```toml title="Prefer"
[project]
name = "acme-money"
requires-python = ">=3.13"
```
