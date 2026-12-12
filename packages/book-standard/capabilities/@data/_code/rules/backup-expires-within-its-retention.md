---
level: must
fact-type: runtime-entity-has-quality
about:
  role: entity
  concept: backup
with:
- people
tightens: null
---

Every **backup** of a **store** the **program** owns
that holds **personal data** expires within the retention stated for its **store**,
counted from when it was taken.

## Why

A backup kept without an end keeps every erased person's data for as long as it lives.
The retention differs from one store to another, as the law and the store's use set it,
so it is stated for each store.

## Examples

```text title="Avoid"
customers backups   hold names and addresses
  retention set     35 days
  expiry            none
```

```text title="Prefer"
customers backups   hold names and addresses
  retention set     35 days
  expiry            each deleted by the backup
                    store 35 days after it
                    was taken
```
