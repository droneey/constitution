---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: download
with: []
tightens: download-checked-against-its-digest
---

The Rust evaluator `quint run` uses is a **download** the project's tool manager installs,
pinned to the release its Quint version names and checked against the **digest** its lockfile holds,
and `QUINT_HOME` names the folder Quint finds it in.
A run that finds no evaluator there fails rather than letting Quint fetch one.
A **formal model** run that is fast enough on `--backend=typescript` passes it instead
and needs no evaluator.

## Why

On its first `--backend=rust` run,
Quint fetches its evaluator from the release on GitHub into `~/.quint`
and checks it against nothing,
so every machine and CI runner then runs whatever that address served.

## Examples

```toml title="Avoid"
# mise.toml
[tools]
"npm:@informalsystems/quint" = "0.33.1"
```

```toml title="Prefer"
# mise.toml
[tools."github:quint-co/quint"]
version = "0.7.1"
version_prefix = "evaluator/v"

[env]
QUINT_HOME = "{{config_root}}/.quint"

[hooks]
postinstall = ['mkdir -p .quint && ln -sfn "$(mise where github:quint-co/quint)" .quint/rust-evaluator-v0.7.1']
```
