---
level: should
fact-type: text-contains-word
about:
  role: text
  concept: statement
with: []
tightens: null
---

No **statement** puts a condition on its subject with `if`, `unless` or `whenever`,
which "While" for a state or "When" for an event says instead.

## Why

A condition opened by another word reads as a second demand or as an exception,
and its reader cannot tell a state the subject is in from an event that happens to it,
so the rule is applied at the wrong time — the EARS templates.

## Examples

```md title="Avoid"
<!-- core/_code/rules/cached-copy-refreshed-on-change.md -->
Every cached copy is refreshed `if` its **source** changed.
```

```md title="Prefer"
<!-- core/_code/rules/cached-copy-refreshed-on-change.md -->
When its **source** changes, every cached copy of it is refreshed.
```
