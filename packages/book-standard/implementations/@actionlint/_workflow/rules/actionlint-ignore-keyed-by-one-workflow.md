---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: null
---

Every **suppression** of actionlint's own checks is an `ignore` **pattern** of its message, under the `paths` key of one workflow in `.github/actionlint.yaml`. It is never `-ignore` on the command line, nor a **pattern** under a key that matches several workflows.

## Why

Actionlint has no comment that silences a finding where it stands, and a pattern matches the message alone, so one on the command line or under a broad key silences that finding in every workflow it reaches.

It states for its own case what suppression-silences-one-finding demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```yaml title="Avoid"
# .github/actionlint.yaml
paths:
  .github/workflows/**/*.yaml:
    ignore:
      # Why: the release step splits RELEASE_FLAGS into several flags on purpose
      - 'SC2086'
```

```yaml title="Prefer"
# .github/actionlint.yaml
paths:
  .github/workflows/release.yaml:
    ignore:
      # Why: the release step splits RELEASE_FLAGS into several flags on purpose
      - 'shellcheck reported issue in this script: SC2086:.+'
```
