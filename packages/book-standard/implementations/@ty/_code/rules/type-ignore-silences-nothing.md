---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: suppression-silences-one-finding
---

ty's **configuration** honours no **suppression** written as a `# type: ignore` **comment**. `respect-type-ignore-comments = false` is set under `[tool.ty.analysis]`.

## Why

Ty otherwise honours `# type: ignore`, which names no rule of ty's and silences every finding on its line.

## Examples

```toml title="Avoid"
[tool.ty.rules]
possibly-unresolved-reference = "error"
```

```toml title="Prefer"
[tool.ty.analysis]
respect-type-ignore-comments = false

[tool.ty.rules]
possibly-unresolved-reference = "error"
```
