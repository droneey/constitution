---
level: must
fact-type: participant-tells-participant
about:
  role: knowledge
  concept: retired-part
with: []
tightens: null
---

Every **retired part** of a published **API contract** is announced, with its removal date, before it is removed. It is removed no earlier than that date. The check of a published **API contract** against its last release passes a removal only of what was retired and is past its announced date, however few callers still seem to call it.

## Why

A caller learns of a removal from the answers it already reads, in time to move, rather than from the failure on the day it happens.

## Examples

```text title="Avoid"
Release 5.0.0
- getOrder answer field "total" removed
```

```text title="Prefer"
Release 4.3.0
- getOrder answer field "total" retired, removed on 2027-06-01;
  read "amount" instead

Release 5.0.0, 2027-06-01
- getOrder answer field "total" removed
```
