---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: failure}
with: []
tightens: null
---

Every `RUN` that pipes runs under a `SHELL` that sets `-o pipefail`, the shell's flag for a **failure** of a command before a pipe's last.

## Why

A `RUN` line is no script that sets its own shell flags, and without `pipefail` a program that fails before a pipe's last one leaves a broken result that the build reports as built.

It states for its own case what failure-never-dropped-unread demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```dockerfile title="Avoid"
RUN node scripts/build-price-list.js | gzip -9 > /srv/price-list.json.gz
```

```dockerfile title="Prefer"
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
RUN node scripts/build-price-list.js | gzip -9 > /srv/price-list.json.gz
```
