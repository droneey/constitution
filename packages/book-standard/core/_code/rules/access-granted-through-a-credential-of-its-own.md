---
level: must
fact-type: credential-grants-access
about: {role: identity, concept: participant}
with: []
tightens: null
---

Every **person** and every service granted **access** is granted it through a **credential** of its own.

## Why

Access granted otherwise than through a credential of one's own leaves no trace of who acted, and cannot be revoked from one without the rest.

## Examples

```text title="Avoid"
ops-console
  access: anyone on the office network
```

```text title="Prefer"
ops-console
  access: by credential
credentials:
  - name: ops-console-anna
    usedBy: [anna]
  - name: ops-console-marek
    usedBy: [marek]
```
