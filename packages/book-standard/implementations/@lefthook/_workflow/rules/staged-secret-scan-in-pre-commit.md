---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: lefthook-hook
with:
- betterleaks
tightens: null
---

The `pre-commit` **Lefthook hook** runs Betterleaks over the **staged files** of every
**version-control commit**.

## Why

A secret stopped before the version-control commit never reaches the repository history,
where it is compromised for good.

## Examples

```yaml title="Avoid"
# lefthook.yaml
pre-push:
  jobs:
    - name: secrets
      run: betterleaks git .
```

```yaml title="Prefer"
# lefthook.yaml
pre-commit:
  parallel: true
  jobs:
    - name: secrets
      run: >-
        bash -o pipefail -c 'git diff --cached --text --no-renames --no-ext-diff
        --no-textconv --no-color --src-prefix=a/ --dst-prefix=b/ |
        betterleaks stdin --git-diff --config .betterleaks.toml
        --ignore-file .betterleaksignore --redact --no-banner'
```
