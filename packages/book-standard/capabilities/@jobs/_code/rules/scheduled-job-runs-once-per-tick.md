---
level: must
fact-type: code-runs-work
about: {role: runner, concept: background-job}
with: []
tightens: null
---

Every **scheduled job** runs once per **tick**, however many instances of the **program** run. Its scheduler claims each **tick** once, in a **store** the instances share, or runs as one copy, never by a timer or a **lock** local to each instance.

## Why

Every instance's timer fires on the same tick, so a second replica doubles every run, and a lock in a file or a memory guards only its own host.

## Examples

```pseudo title="Avoid"
# invoices/presentation/jobs/send-overdue-reminders
schedule("send-overdue-reminders", {
  every: hourly,
  claimedIn: localLock,  # one lock in each instance
  missed: skip,
  overlapping: skip
}, run)
```

```pseudo title="Prefer"
# invoices/presentation/jobs/send-overdue-reminders
schedule("send-overdue-reminders", {
  every: hourly,
  claimedIn: sharedTickStore,
  missed: skip,
  overlapping: skip
}, run)
```
