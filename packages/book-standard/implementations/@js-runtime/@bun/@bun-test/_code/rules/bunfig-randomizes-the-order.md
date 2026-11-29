---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: run}
with: []
tightens: case-order-shuffled
---

Every **run** of the **specs** shuffles the **cases**. `bunfig.toml` and `bunfig.integration.toml` set `randomize = true`. Exempt: a **run** of the mutation **tool**.

## Why

Bun otherwise runs the cases in the order they are written, so a case that leans on an earlier one passes every run until someone runs it alone.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[test]
pathIgnorePatterns = ["tests/**", "**/*.integration.test.*"]
```

```toml title="Prefer"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[test]
pathIgnorePatterns = ["tests/**", "**/*.integration.test.*"]
randomize = true
```
