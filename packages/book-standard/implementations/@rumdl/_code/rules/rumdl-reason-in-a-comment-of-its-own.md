---
level: must
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: suppression
with: []
tightens: suppression-states-its-reason
---

Every rumdl **suppression**'s **reason** stands in an HTML **comment** of its own,
on the **suppression**'s line or on the line above it.
It is never written after the **rule**'s code inside the **suppression**.

## Why

Rumdl reads each word after the code as the name of another rule,
so a reason written there is no reason to rumdl and names rules it does not know.

## Examples

```markdown title="Avoid"
<!-- rumdl-disable-next-line MD033 Markdown has no key element -->
<kbd>Ctrl</kbd> + <kbd>K</kbd> opens the search.
```

```markdown title="Prefer"
<!-- Why: Markdown has no key element, and a reader's screen reader announces <kbd>. -->
<!-- rumdl-disable-next-line MD033 -->
<kbd>Ctrl</kbd> + <kbd>K</kbd> opens the search.
```
