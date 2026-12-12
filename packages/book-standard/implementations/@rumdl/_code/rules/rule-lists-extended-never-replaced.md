---
level: must
fact-type: setting-lies-in-file
about:
  role: setting
  concept: own-setting
with: []
tightens: own-settings-only-add
---

Every **own setting** of rumdl's lists of **lint rules** extends them, never replaces them.
The project adds a **lint rule** with `extend-enable`
and removes with `extend-disable` only a rumdl **lint rule** that holds no active **rule**,
never with `enable` or `disable`,
and a `[per-file-ignores]` of its own repeats the entries its **chapters** compute.

## Why

`disable` and `[per-file-ignores]` replace those its chapters compute
and bring back what they lifted, and `enable` turns off every default rule it does not name,
so rumdl stops formatting.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/rumdl.json
# .rumdl.toml
[global]
enable = ["MD001", "MD025"]
disable = ["MD013"]
```

```toml title="Prefer"
#:schema https://json.schemastore.org/rumdl.json
# .rumdl.toml
[global]
extend-enable = ["MD001", "MD025"]
extend-disable = ["MD013"]
```
