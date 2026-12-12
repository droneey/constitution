---
level: must
fact-type: credential-grants-access
about:
  role: credential
  concept: credential
with: []
tightens: null
---

Every **credential** is used by one identity only, such as a **person**, a service or an **agent**,
never shared between two.
Every **person** and every service granted **access** is granted it through a **credential**.

## Why

A credential shared between identities leaves no trace of who acted,
and revoking it from one takes it from all.

## Examples

```text title="Avoid"
ops-console
  access: anyone on the office network
```

```text title="Avoid"
credentials:
  - name: ops-console
    usedBy:
      - anna
      - marek
      - deploy-pipeline
```

```text title="Prefer"
credentials:
  - name: ops-console-anna
    usedBy:
      - anna
  - name: ops-console-marek
    usedBy:
      - marek
  - name: ops-console-deploy-pipeline
    usedBy:
      - deploy-pipeline
```
