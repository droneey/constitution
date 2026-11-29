---
level: must
fact-type: code-uses-value
about: {role: value, concept: credential}
with: []
tightens: null
---

Every **credential** serves one purpose.

## Why

A credential that serves two purposes carries the permissions of both, so whoever takes it for one can do the other's work — least privilege.

## Examples

```text title="Avoid"
credentials:
  - name: billing-production
    usedBy: [billing]
    purposes: [invoicing, marketing analytics]
    permissions: [invoices:write, customers:read-all]
```

```text title="Prefer"
credentials:
  - name: billing-production
    usedBy: [billing]
    purposes: [invoicing]
    permissions: [invoices:write]
  - name: analytics-production
    usedBy: [analytics]
    purposes: [marketing analytics]
    permissions: [customers:read-all]
```
