---
level: must
fact-type: activity-changes-artefact
about:
  role: artefact
  concept: api-contract
with: []
tightens: format-changed-in-steps
---

Every published **API contract** changes in place only by addition: a new **operation**,
a new optional field of an **API request** or a new field of an **answer**.
A removal or a change of meaning ships beside the old form, as a new version or,
in a style that has no versions, under a new **name**.
Exempt: the removal of what was retired and announced.

## Why

A caller the program does not deploy breaks the day a field it reads disappears or changes meaning —
the expand–contract pattern.

## Examples

```text title="Avoid"
operation getOrder
  answer:
-   total: Money
+   amount: Money
```

```text title="Prefer"
operation getOrder
  answer:
    total: Money      retired, removed on 2027-06-01
+   amount: Money
```
