---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: app}
with: []
tightens: null
---

Every vital of the **app** stays within the project's budget, and below its **app store**'s threshold where it sets a stricter one. The vitals are its cold start, its slow and frozen frames and its rate of the system's not-responding reports.

## Why

They measure what people feel of an app (the wait to open it, the stutter, the frozen answer to a tap) and an app store that publishes such thresholds shows an app that crosses them to fewer people.

It builds on `felt-speed-measured-in-the-field-within-budget`.

## Examples

```yaml title="Avoid"
# budgets/app-vitals.yaml
coldStartP90Ms: 4000
userPerceivedAnrRatePercent: 1.0   # above Google Play's 0.47% threshold
```

```yaml title="Prefer"
# budgets/app-vitals.yaml
coldStartP90Ms: 1500
slowFramesPercent: 5
frozenFramesPercent: 0.1
userPerceivedAnrRatePercent: 0.2
googlePlayAnrThresholdPercent: 0.47
```
