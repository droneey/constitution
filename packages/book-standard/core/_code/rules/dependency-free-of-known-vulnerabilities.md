---
level: must
fact-type: run-reports-knowledge
about: {role: run, concept: check}
with: []
tightens: null
---

Every known **vulnerability** of a **dependency**, a development one included, fails the **check** of every **change**. Exempt: an **accepted vulnerability**.

## Why

A known vulnerability shipped is one an attacker already knows how to use, whatever its severity says of it in general, and one kept without a person who accepted it and a date to review it is forgotten until it is exploited.

## Examples

```text title="Avoid"
$ audit
1 moderate, 2 low
left as they are: low, or only
in development
```

```text title="Prefer"
$ audit
1 moderate, accepted:
  CVE-2025-31842 in path-matcher
  10.3.0, development only
  why: the linter walks only our
    own files with it
  accepted by Ann Lee
  review by 2026-12-01
```
