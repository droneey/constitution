---
level: must
fact-type: participant-reads-artefact
about:
  role: artefact
  concept: file
with: []
tightens: null
---

While any reader of a TOML **file** reads only TOML 1.0, that **file** holds only what 1.0 allows.
It holds nothing 1.1 added, such as an inline **table** across lines or with a trailing comma,
a `\e` or `\x` escape, or a **time** without its seconds.

## Why

A reader of 1.0, as the parsers of many standard libraries still are,
refuses the whole file for one construct of 1.1 — TOML 1.0.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.uv.sources]
acme-orders-kernel = {
  workspace = true,
} # TOML 1.1 only
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.uv.sources]
acme-orders-kernel = { workspace = true }
```
