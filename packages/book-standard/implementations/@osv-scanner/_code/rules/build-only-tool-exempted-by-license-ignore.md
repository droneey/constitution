---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: tool}
with: []
tightens: null
---

Every **tool** exempted from the allowlist is exempted by `license.ignore = true` in its entry, never by an override of its **licence**. Such a **tool** only builds, tests or checks the **program**.

## Why

An override of the licence of a tool that never ships cannot be told from one that lets a licence through, while `license.ignore` skips only the licence, so the tool's vulnerabilities are still checked.

It builds on `dependency-licence-on-the-allowlist`.

## Examples

```toml title="Avoid"
[[PackageOverrides]]
name = "caniuse-lite"
ecosystem = "npm"
license.override = ["MIT"]
```

```toml title="Prefer"
[[PackageOverrides]]
name = "caniuse-lite"
ecosystem = "npm"
license.ignore = true
```
