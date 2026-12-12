---
level: must
fact-type: participant-told-of-occurrence
about:
  role: occurrence
  concept: personal-data-breach
with: []
tightens: null
---

Every **personal data breach** is notified to the authority the law
that binds the **product** names, within the time that law sets.
Exempt: a breach that law does not ask to be notified, such as one unlikely to put people at risk.

## Why

The deadline runs from when the breach is known, 72 hours under the GDPR's Article 33,
and a late notice is a breach of its own.

## Examples

```text title="Avoid"
law's limit   72 h from being known
Mon 09:00     breach known
Fri 16:00     authority notified
```

```text title="Prefer"
law's limit   72 h from being known
Mon 09:00     breach known
Tue 15:00     authority notified, the
              rest to follow
```
