---
level: should
fact-type: code-declares-declaration
about: {role: code, concept: background-job}
with: []
tightens: null
---

Every **scheduled job** declares what happens to a **tick** that comes while its last **run** still works: it is skipped, waits or replaces that **run**.

## Why

The scheduler's default decides otherwise, and runs piled on a slow one overload what they touch.

## Examples

```pseudo title="Avoid"
# invoices/presentation/jobs/send-overdue-reminders
schedule("send-overdue-reminders", {
  every: hourly,
  missed: runOnceLate({ within: hours(6) })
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
