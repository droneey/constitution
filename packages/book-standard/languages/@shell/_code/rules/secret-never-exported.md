---
level: must
fact-type: process-receives-value
about: {role: value, concept: secret}
with: []
tightens: runner-script-passes-each-secret-only-to-its-reader
---

Every **secret** a **script** receives stays out of the variables it exports, the one it came by included. It reaches the **program** that reads it as a variable set for that **program** alone or on its **standard input**.

## Why

Every program a script runs inherits what it exported, so a secret exported once reaches every tool, and every tool those start — least privilege.

## Examples

```bash title="Avoid"
#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

export PAYMENTS_TOKEN
PAYMENTS_TOKEN="$(vault kv get -field=token secret/payments)"
fetch-payouts | settle-payouts # fetch-payouts gets the token too
```

```bash title="Prefer"
#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

payments_token="$(vault kv get -field=token secret/payments)"
fetch-payouts | PAYMENTS_TOKEN="$payments_token" settle-payouts
```
