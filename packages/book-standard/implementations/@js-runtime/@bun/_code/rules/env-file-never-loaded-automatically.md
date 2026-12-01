---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: file
with:
- deployment
tightens: null
---

Bun never loads an environment **file**, such as `.env`, on its own. Every `bunfig` a **run** reads sets `env = false`, which turns the loading off for every Bun command, its **test runner** and its scripts included, and an entry **run** without one carries `--no-env-file` in its shebang, so the **program** parses only the variables its deployment provides.

## Why

A file loaded behind the program's back sets values nobody declared, and hides a missing one; `--no-env-file` alone reaches no process a script starts, and a run given another `bunfig` by `--config` reads none of `bunfig.toml`.

It builds on `configuration-enters-only-through-its-declaration`.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
[test]
randomize = true
```

```toml title="Prefer"
#:schema https://json.schemastore.org/bunfig.json
# bunfig.toml
env = false

[test]
randomize = true
```
