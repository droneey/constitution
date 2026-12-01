---
level: must
fact-type: occurrence-reported-to-participant
about:
  role: occurrence
  concept: security-incident
with: []
tightens: null
---

Every **security incident** is reported to the authority the law that binds the **product** names, within the time that law sets.

## Why

The deadline runs from when the maker learns of it, and a late report is a breach of its own: the EU's Cyber Resilience Act, binding since 11 September 2026, asks for an early warning within 24 hours and a notification within 72, of a program from an app store as much as of a package from a registry.

## Examples

```text title="Avoid"
Mon 10:00  told: 4.2 is exploited
Thu 16:00  4.2.1 released
Fri 09:00  blog post
```

```text title="Prefer"
Mon 10:00  told: 4.2 is exploited
Mon 18:00  early warning to the
           authority, within 24 h
Wed 09:00  notification to the
           authority, within 72 h
Wed 12:00  users told: update to
           4.2.1, or turn off sync
```
