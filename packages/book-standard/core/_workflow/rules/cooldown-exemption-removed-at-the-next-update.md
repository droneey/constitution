---
level: must
fact-type: change-adopts-release
about: {role: release, concept: release}
with: []
tightens: null
---

Every **release** listed by **name** as exempt from the cooldown is taken off that list at the next update of its **dependency**.

## Why

Of ten major hijacked releases of 2024 and 2025, seven were found within hours, and the largest package registry lets an author unpublish a release for its first three days, so a release that waited three days has outlived most hijacks and can no longer vanish from under its adopters — Woodruff's dependency cooldowns (2025).

## Examples

```text title="Avoid"
cooldown exemptions
  path-matcher 10.3.1  CVE-2025-31842
    (path-matcher has been at 10.4.0 for a month)
```

```text title="Prefer"
cooldown exemptions
  (none: path-matcher 10.3.1's exemption
   left with the update to 10.4.0)
```
