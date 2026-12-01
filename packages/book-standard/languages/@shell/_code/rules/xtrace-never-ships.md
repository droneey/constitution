---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: shell-script
with: []
tightens: null
---

No committed **script** turns on `set -x`.

## Why

The trace prints every shell command with its expanded arguments, secrets included, into logs that others read.

## Examples

```bash title="Avoid"
#!/usr/bin/env bash
set -euxo pipefail # traces the token into the log
shopt -s inherit_errexit

payments_token="$(vault kv get -field=token secret/payments)"
fetch-payouts | PAYMENTS_TOKEN="$payments_token" settle-payouts
```

```bash title="Prefer"
#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

payments_token="$(vault kv get -field=token secret/payments)"
fetch-payouts | PAYMENTS_TOKEN="$payments_token" settle-payouts
```
