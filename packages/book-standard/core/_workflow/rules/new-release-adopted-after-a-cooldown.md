---
level: must
fact-type: change-adopts-release
about:
  role: release
  concept: release
with: []
tightens: null
---

Every new **release** of a **dependency** is adopted only after a cooldown of at least ${parameter.release-cooldown-days} days. Exempt: a **release** that fixes a known **vulnerability** that cannot wait, listed by **name** as exempt with its advisory beside it, taken off that list at the next update of its **dependency**.

## Why

Of ten major hijacked releases of 2024 and 2025, seven were found within hours, and the largest package registry lets an author unpublish a release for its first three days, so a release that waited three days has outlived most hijacks and can no longer vanish from under its adopters — Woodruff's dependency cooldowns (2025).

## Examples

```text title="Avoid"
Mon 09:00  pretty-dates 3.2.0 out
Mon 09:20  update merged
Mon 15:00  3.2.0 pulled: hijacked
```

```text title="Prefer"
Mon 09:00  pretty-dates 3.2.0 out
Mon 15:00  3.2.0 pulled: hijacked
Wed 10:00  3.2.1 out
Sat 10:00  3.2.1 three days old:
           update merged
```

```text title="Avoid"
cooldown exemptions
  path-matcher 10.3.1   advisory GHSA-x7q2
dependencies
  path-matcher 10.4.0
```

```text title="Prefer"
cooldown exemptions
  (none)
dependencies
  path-matcher 10.4.0
```
