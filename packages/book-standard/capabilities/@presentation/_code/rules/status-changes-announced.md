---
level: must
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: status-message}
with: []
tightens: null
---

Every **status message** the **interface** shows is announced to **assistive technology**.

## Why

A change that is only shown is missed by everyone who cannot see it — WCAG 2.2, Status Messages.

## Examples

```pseudo title="Avoid"
function SaveStatus({ status })
  return Text(status is Saved ? "Address saved" : "")   # shown, never announced
```

```pseudo title="Prefer"
function SaveStatus({ status })
  return LiveRegion({ politeness: Polite }, status is Saved ? "Address saved" : "")
```
