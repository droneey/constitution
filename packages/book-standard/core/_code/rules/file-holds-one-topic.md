---
level: should
fact-type: artefact-has-concern
about:
  role: artefact
  concept: file
with: []
tightens: null
---

Every **file** holds one **topic**. An unrelated export goes to its own **file**. Every **file** is named after its **topic**.

## Why

A file of two topics hides one behind the other, so a reader looks for it elsewhere, and a change to either touches the file of both.

## Examples

```pseudo title="Avoid"
# invoices/domain/invoice/entities/invoice.aggregate
type Invoice = { total: Money }

function checkIsWeekend(date)
  return date.weekday in WEEKEND_DAYS
```

```pseudo title="Prefer"
# invoices/domain/invoice/entities/invoice.aggregate
type Invoice = { total: Money }

# shared/calendar/check-is-weekend
function checkIsWeekend(date)
  return date.weekday in WEEKEND_DAYS
```
