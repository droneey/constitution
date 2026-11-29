---
level: should
fact-type: activity-reports-quality
about: {role: quality, concept: found-problem}
with: []
tightens: null
---

Every **problem a change finds outside its task** is reported.

## Why

A problem seen and left unsaid is found again by the next reader, or not at all, while it does its harm.

## Examples

```text title="Avoid"
Done: refunds for paid orders.
The check passes.
```

```text title="Prefer"
Done: refunds for paid orders.
The check passes.

Found outside the task, left as it is:
invoices/send-invoice sends a second
email when the mail server times out.
```
