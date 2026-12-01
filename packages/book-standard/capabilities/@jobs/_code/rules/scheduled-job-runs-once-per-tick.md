---
level: must
fact-type: code-runs-work
about:
  role: runner
  concept: background-job
with: []
tightens: null
---

Every **scheduled job** runs once per **tick**, however many instances of the **program** run. Its scheduler claims each **tick** once in a **store** the instances share, or runs as one copy, never by a timer or a **lock** local to each instance. Every **run** is keyed by its **tick** and idempotent, so a **tick** run twice changes nothing the first **run** did not. It declares what happens to a **tick** missed while nothing ran (run once late, within a **deadline**, or skipped) and to one that comes while its last **run** still works (skipped, waits or replaces that **run**). One set in a local **time** states what it does in the hour a change of clock skips or repeats.

## Why

Every instance's timer fires on the same tick and schedulers promise about one run per tick, sometimes two and sometimes none, so an unkeyed run repeats its effect, a default for missed or overlapping ticks overloads what it touches, and a job in local time runs twice or not at all when the clocks change — the idempotent receiver.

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
