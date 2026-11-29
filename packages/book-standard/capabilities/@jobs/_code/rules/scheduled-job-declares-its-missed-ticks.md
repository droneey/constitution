---
level: should
fact-type: code-declares-declaration
about: {role: code, concept: background-job}
with: []
tightens: null
---

Every **scheduled job** declares what happens to a **tick** missed while nothing ran: it is run once late, within a **deadline**, or skipped.

## Why

The scheduler's default decides otherwise, and a backlog of missed ticks run at once after an outage overloads what they touch.

## Examples

```pseudo title="Avoid"
# invoices/presentation/jobs/send-overdue-reminders
schedule("send-overdue-reminders", {
  every: hourly,
  overlapping: skip
}, run)
```

```pseudo title="Prefer"
# invoices/presentation/jobs/send-overdue-reminders
schedule("send-overdue-reminders", {
  every: hourly,
  missed: runOnceLate({ within: hours(6) }),
  overlapping: skip
}, run)
```
