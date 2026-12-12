---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: live-region
with:
- presentation
tightens: null
---

Every **live region** is in the **document**, empty, before a message is put into it.

## Why

A region rendered together with its text is often not announced at all,
so the status message assistive technology must be told of is lost — WCAG 2.2, Status Messages.

## Examples

```tsx title="Avoid"
{saved && <p role="status">Cart saved</p>}
```

```tsx title="Prefer"
<p role="status">{saved ? "Cart saved" : ""}</p>
```
