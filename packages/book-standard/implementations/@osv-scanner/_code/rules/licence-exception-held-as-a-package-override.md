---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: suppression-silences-one-finding
---

Every **licence** exception is a **suppression**, a `[[PackageOverrides]]` entry that names its one **package**, never one that matches several.

## Why

An entry that matches several packages silences the licence of each, the next one an update brings in among them, and no reader can tell which of them it was meant for.

## Examples

```toml title="Avoid"
[[PackageOverrides]]
ecosystem = "npm"
license.override = ["MIT"]
```

```toml title="Prefer"
[[PackageOverrides]]
name = "spdx-exceptions"
ecosystem = "npm"
license.override = ["CC-BY-3.0"]
```
