---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: shell-script}
with: []
tightens: null
---

Every executable **script** names its shell on its first line. The line is `#!/usr/bin/env bash`, or `#!/bin/sh` for a **script** written to POSIX alone.

## Why

A script run by another shell than its own fails on the first construct that shell lacks, often silently, and `env` finds the Bash the caller's path puts first rather than an older one the system keeps at a fixed path.

## Examples

```bash title="Avoid"
#!/bin/sh
set -eu

main() {
  local -a invoice_files=(invoices/*.pdf)
  zip invoices.zip "${invoice_files[@]}"
}

main "$@"
```

```bash title="Prefer"
#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

main() {
  local -a invoice_files=(invoices/*.pdf)
  zip invoices.zip "${invoice_files[@]}"
}

main "$@"
```
