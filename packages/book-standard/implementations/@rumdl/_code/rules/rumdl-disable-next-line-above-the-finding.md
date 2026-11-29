---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: suppression-silences-one-finding
---

Every rumdl **suppression** is a `<!-- rumdl-disable-next-line MD<nnn> -->` **comment** on the line above its **finding**. It is never a `rumdl-disable` over a range nor a `rumdl-disable-file`.

## Why

A range or a file silences the rule on every line it covers, findings nobody meant to allow among them.

## Examples

```markdown title="Avoid"
<!-- Why: Markdown has no key element, and a reader's screen reader announces <kbd>. -->
<!-- rumdl-disable MD033 -->
<kbd>Ctrl</kbd> + <kbd>K</kbd> opens the search.
<!-- rumdl-enable MD033 -->
```

```markdown title="Prefer"
<!-- Why: Markdown has no key element, and a reader's screen reader announces <kbd>. -->
<!-- rumdl-disable-next-line MD033 -->
<kbd>Ctrl</kbd> + <kbd>K</kbd> opens the search.
```
