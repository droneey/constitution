---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: sign-in-password
with: []
tightens: null
---

No **sign-in password** is changed by force on a schedule. Exempt: a **password** with **evidence** of its compromise.

## Why

Forced rotation pushes people to a predictable next password, one character away from the last — NIST SP 800-63B-4.

## Examples

```text title="Avoid"
password policy
  expires         every 90 days
  once expired    changed before
                  the next sign-in
```

```text title="Prefer"
password policy
  expires         never
  forced change   only on evidence
                  of its compromise
```
