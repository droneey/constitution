---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referent
  concept: personal-data
with: []
tightens: null
---

Every kind of **personal data** the **program** collects, stores or passes on is listed in the **inventory**. It is listed with its purpose, the legal basis of that purpose, its retention period, the **data recipients** it reaches and the regions it is sent to.

## Why

Data nobody listed is kept beyond its purpose and missed by every request to export or erase it.

## Examples

```text title="Avoid"
inventory
  email address    kept
```

```text title="Prefer"
inventory
  email address
    purpose      order updates, sign-in
    basis        contract
    retention    account's life + 30 days
    recipients   mail provider (processor)
    regions      EU
```
