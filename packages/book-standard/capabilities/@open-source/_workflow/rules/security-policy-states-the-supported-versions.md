---
level: should
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: security-policy}
with: []
tightens: null
---

Every **public repository**'s **security policy** says which of its versions get security fixes.

## Why

A finder who cannot tell whether a version gets a fix stops waiting and goes public before the fix ships.

## Examples

```text title="Avoid"
SECURITY.md

## Reporting
Report a vulnerability through the
repository's private reporting.
```

```text title="Prefer"
SECURITY.md

## Supported versions
4.x   security fixes
3.x   security fixes until 2027-03-01
< 3   none

## Reporting
Report a vulnerability through the
repository's private reporting.
```
