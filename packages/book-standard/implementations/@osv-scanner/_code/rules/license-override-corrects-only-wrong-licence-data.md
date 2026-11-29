---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: dependency}
with: []
tightens: dependency-licence-on-the-allowlist
---

Every `license.override` names the **licence** its **package**, a **dependency**, really has, never one the allowlist holds and the **package** lacks. It corrects a **licence** the scan's **licence** data, deps.dev's by default, names wrongly.

## Why

An override corrects the data, and used to let a licence through it hides an obligation the project took on.

## Examples

```toml title="Avoid"
[[PackageOverrides]]
name = "sharp"
ecosystem = "npm"
license.override = ["MIT"]
```

```toml title="Prefer"
[[PackageOverrides]]
name = "sharp"
ecosystem = "npm"
license.override = ["Apache-2.0"]
```
