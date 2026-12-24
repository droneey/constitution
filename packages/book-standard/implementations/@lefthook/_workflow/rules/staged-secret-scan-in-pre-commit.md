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
      run: git diff --cached --no-renames --no-textconv | betterleaks stdin --git-diff --redact
```
