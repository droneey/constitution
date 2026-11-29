---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: host-setting}
with: []
tightens: null
---

Every **setting its host hands** the **program** from several sources is taken, of the sources that give it, from the one that reaches the fewest of the **program**'s **runs**, and from a default the **program** ships with only where no source gives it. Where two sources reach the same **runs**, the **configuration declaration** names the one that wins.

## Why

In any other order a broader choice outranks a narrower one, so a value set for one instance or one deployment environment cannot win without the source every other one shares being edited.

## Examples

```text title="Avoid"
setting checkoutTimeout
  default                  10 s
  deployment production    5 s
  instance eu-2            8 s
  taken on eu-2            5 s, the broader source wins
```

```text title="Prefer"
setting checkoutTimeout
  default                  10 s
  deployment production    5 s
  instance eu-2            8 s
  taken on eu-2            8 s
```
