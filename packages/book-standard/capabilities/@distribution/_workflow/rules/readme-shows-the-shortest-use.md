---
level: should
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: readme}
with: []
tightens: null
---

Every **distributed package**'s **readme** shows its shortest use beside the line that installs it. For a **configuration** **package** that is the one line that extends it, with its options; for a command-line tool, its first command.

## Why

A consumer adopts a package from its readme, and one that must be read in full to start is not adopted.

## Examples

```text title="Avoid"
README.md

# shop-lint-config

## Install
    install shop-lint-config

See docs/ for how to use it.
```

```text title="Prefer"
README.md

# shop-lint-config

## Install
    install shop-lint-config

## Use
In the lint tool's configuration:
    extends shop-lint-config({ strict: true })
```
