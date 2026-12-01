---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: fact
with: []
tightens: null
---

Every **fact** an **agent** learns that the project's **files** lack goes into the project's **file** its kind takes, such as `PROJECT.md` for a **fact** of the **product** or a **module**'s **readme** for one of the **module**, never only into an **agent**'s private memory.

## Why

Knowledge kept in one agent's private memory is lost to every other person and agent, who work on without it or learn it again.

## Examples

```text title="Avoid"
Agent's memory, on one machine:
  a settlement is the bank's
  payout of a day's charges
```

```text title="Prefer"
PROJECT.md
  ## Glossary
+ Settlement: the bank's payout
+ of a day's charges.
```
