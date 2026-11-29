---
level: must
fact-type: failure-reaches-code
about: {role: failure, concept: defect}
with: []
tightens: defect-never-replaced-by-a-fallback
---

Every **script** fails on the expansion of an unset variable, a **defect**, never expanding it to nothing. It runs under `set -u`, set before its first **shell command**. Exempt: a **sourced file**, and an expansion that gives its own default, such as `${name:-}`.

## Why

By default the shell expands a variable never set, a misspelt one among them, to nothing and carries on, as a removal of a path built from an empty variable removes from the root — fail fast.

## Examples

```bash title="Avoid"
#!/usr/bin/env bash
set -eo pipefail
shopt -s inherit_errexit

main() {
  rm -rf -- "$RELEASE_DIR/build" # RELEASE_DIR unset: removes /build
}

main "$@"
```

```bash title="Prefer"
#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

main() {
  rm -rf -- "$RELEASE_DIR/build"
}

main "$@"
```
