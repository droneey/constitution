---
level: must
fact-type: credential-grants-access
about:
  role: credential
  concept: credential
with: []
tightens: null
---

Every **credential** serves one **deployment environment**, never two.

## Why

A credential shared between environments lets a leak from the least guarded one reach the data of every other, production's among them.

## Examples

```text title="Avoid"
credentials:
  - name: billing-database
    environments:
      - staging
      - production
```

```text title="Prefer"
credentials:
  - name: billing-database-staging
    environments:
      - staging
  - name: billing-database-production
    environments:
      - production
```
