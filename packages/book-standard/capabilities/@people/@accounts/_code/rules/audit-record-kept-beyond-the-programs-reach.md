---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: audit-record
with: []
tightens: null
---

Every **audit record** leaves the **program** for a **store** the **program** cannot change
or delete.
It stays beyond the **program**'s reach until the retention period the project sets
for **audit records** ends.

## Why

An intruder who takes the program erases a record it can reach, and with it the attack it recorded,
while a store that never lets the record go keeps personal data past its retention.

## Examples

```text title="Avoid"
audit records
  store     table audit_records in the
            program's own database
  program   select, insert, update, delete
  kept      for ever
```

```text title="Prefer"
audit records
  store     write-once log store in a
            separate cloud account
  program   append only
  kept      400 days, the project's
            retention, then expired
            by the store
```
