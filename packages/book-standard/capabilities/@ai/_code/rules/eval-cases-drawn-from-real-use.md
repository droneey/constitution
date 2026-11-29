---
level: must
fact-type: eval-holds-eval-case
about: {role: eval, concept: eval}
with: []
tightens: null
---

Every **eval** draws its **eval cases** from real use and from its **model task**'s known **failures**. Exempt: the **eval** of a **model task** not yet in use, which draws them from the inputs that task is built for.

## Why

Cases invented at a desk measure the inputs their author imagined, so the eval passes while the failures real use meets go on.

## Examples

```text title="Avoid"
triage-ticket eval cases
1  written   "My order is late."     -> shipping
2  written   "I want a refund."      -> returns
3  written   "Card charged twice."   -> billing
```

```text title="Prefer"
triage-ticket eval cases
1  sampled 2026-10-14   "parcel says delivered, porch is empty"    -> shipping
2  sampled 2026-10-21   "charged in USD though I picked EUR"        -> billing
3  failure #412         "label for the 2nd item and refund it"      -> returns
```
