---
level: must
fact-type: code-performs-effect
about: {role: code, concept: schema-migration}
with: []
tightens: null
---

Every **schema migration** drops, renames or changes the meaning of a part of the **store's schema**, such as a table, a column or a stored **value**, only once no running release of any **program** that reads or writes the **store** still reads or writes it, an older **release of the program** during a rolling deploy included. Exempt: a **schema migration** of a **store** whose every reader and writer stops while it runs, such as an embedded database's that its one **program** applies as it opens it.

## Why

A schema migration applied before its release starts drops what the release still running beside it reads or writes, so every request that older release serves fails until the deploy ends — the expand–contract pattern.

It builds on `format-changed-in-steps`.

## Examples

```text title="Avoid"
release 1.5
  0011  rename orders.total
        to orders.total_cents
```

```text title="Prefer"
release 1.5
  0011      add orders.total_cents
  code      writes both, reads total
  backfill  total_cents from total,
            in batches, a run of its own
release 1.6
  code      writes both, reads total_cents
release 1.7
  code      writes only total_cents
release 1.8, once 1.6 runs nowhere
  0012      drop orders.total
```
