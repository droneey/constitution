---
level: must
fact-type: occurrence-recorded-in-artefact
about:
  role: occurrence
  concept: personal-data-breach
with: []
tightens: null
---

Every **personal data breach** is recorded with its effects and its remedy.

## Why

A breach left unrecorded cannot be shown to the authority the law names, which asks to see every breach, and its remedy cannot be checked.

## Examples

```text title="Avoid"
2026-10-14  backup store made public by mistake;
            closed
```

```text title="Prefer"
breach 2026-10-14
  when      2026-10-14 09:10 to 11:40
  what      backup of addresses public
  effects   3,120 customers' addresses
            readable; 2 downloads logged
  remedy    store closed, access test added,
            customers told
```
