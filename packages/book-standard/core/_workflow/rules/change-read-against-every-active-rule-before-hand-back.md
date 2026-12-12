---
level: must
fact-type: activity-precedes-activity
about:
  role: later
  concept: change
with: []
tightens: null
---

Every **change** is handed back only once whoever made it has read it against every **active rule**.

## Why

The check holds only the rules a tool can hold,
so a change read against nothing more hands every breach of a rule held in prose to its reviewer,
or ships it.

## Examples

```text title="Avoid"
$ check
lint   no error, no warning
tests  212 passed
Agent: Done; the check passes.
(the new error message shows a stack
 trace, which a rule no tool holds
 forbids)
```

```text title="Prefer"
$ check
lint   no error, no warning
tests  212 passed
Agent: Read against the active rules:
       the new error message showed a
       stack trace; it now says what
       happened and what to do. Done.
```
