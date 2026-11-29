---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: own-ast-grep-rule}
with: []
tightens: null
---

Every **ast-grep rule of the project's own** names the **files** it checks by `files`.

## Why

A rule left unscoped runs on every file of its language, those it was not written for among them.

## Examples

```yaml title="Avoid"
# ast-grep/no-money-as-number.yaml
id: no-money-as-number@typescript
language: Tsx
rule:
  pattern: 'amount: number'
```

```yaml title="Prefer"
# ast-grep/no-money-as-number.yaml
id: no-money-as-number@typescript
language: Tsx
files:
  - src/features/**/domain/**/*.ts
rule:
  pattern: 'amount: number'
```
