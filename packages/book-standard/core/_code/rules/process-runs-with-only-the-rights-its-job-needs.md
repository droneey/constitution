---
level: must
fact-type: program-holds-capability
about:
  role: program
  concept: program
with: []
tightens: null
---

Every **program** runs as a **user** of its operating system with only the rights and the file access its job needs.

## Why

A flaw that runs code in a process with more rights than its job needs reaches everything those rights reach — least privilege (NIST SP 800-53 AC-6). A reviewer tells a breach by the counterfactual test: a permission, right or variable is not needed if it could be removed, or the set replaced by narrower ones granting less, with the job still done in every case it has, reaching nothing it did not reach before. A tool holds the clear-cut breaches: running as root, and capabilities added to its process.

## Examples

```text title="Avoid"
service: invoices
user: root
```

```text title="Prefer"
service: invoices
user: invoices
readOnly:
- /srv/invoices/templates
writable:
- /var/invoices
```
