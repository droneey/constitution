---
level: must
fact-type: consent-covers-activity
about:
  role: activity
  concept: activity
with: []
tightens: null
---

Every action of an **agent** that reaches beyond its **task**, in the **repository** or outside it,
by adding a new **dependency** or **package**,
changing a **published entry** or a stored **format**,
or bringing back what a recorded decision rejected, is asked of its **person** before it is taken.
Exempt: an action the **task** its **person** set names.

## Why

These changes are hard to take back once others build on them,
so one made unasked binds the person to a decision they never took.

## Examples

```text title="Avoid"
Person: Parse the dates in the
        import.
Agent:  Done; I added a date
        library to parse them.
```

```text title="Prefer"
Person: Parse the dates in the
        import.
Agent:  They come in one ISO form.
        Parse it in a few lines of
        our own, or add a date
        library?
Person: Our own.
```
