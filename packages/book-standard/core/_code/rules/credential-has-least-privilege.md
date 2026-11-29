---
level: must
fact-type: credential-carries-permission
about: {role: credential, concept: credential}
with: []
tightens: null
---

Every **credential** has only the **permissions** its job needs.

## Why

A credential with more permissions than its job lets whoever takes it use all of them — least privilege (NIST SP 800-53 AC-6). A reviewer tells a breach by the counterfactual test: a permission, right or variable is not needed if it could be removed, or the set replaced by narrower ones granting less, with the job still done in every case it has, reaching nothing it did not reach before. A tool holds the clear-cut breach: a wildcard permission such as `*`.

## Examples

```text title="Avoid"
credentials:
  - name: billing-production
    usedBy: [billing]
    permissions: ["*"]
```

```text title="Prefer"
credentials:
  - name: billing-production
    usedBy: [billing]
    permissions: [invoices:write]
```
