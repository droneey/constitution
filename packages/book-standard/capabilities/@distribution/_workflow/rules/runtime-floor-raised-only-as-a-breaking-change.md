---
level: must
fact-type: activity-changes-artefact
about: {role: activity, concept: change}
with: []
tightens: null
---

Every **change** that raises a **distributed package**'s **runtime floor** is released as a breaking one: as a major version under semantic versioning, and under calendar versioning only once the deprecation period has passed since a **release of a distributed package** that announced it. Exempt: a raise released otherwise where the **registry**'s resolver skips a **release** whose floor the **consumer**'s runtime misses.

## Why

A consumer takes without reading it every patch, every minor under a range and every calendar version inside the deprecation period, so a floor raised there breaks a consumer whose resolver does not keep it on the last release that runs — Semantic Versioning, and Calendar Versioning.

## Examples

```text title="Avoid"
scheme   semantic versioning
2.1.0   runtime >=20.0.0
2.2.0   runtime >=22.0.0
```

```text title="Prefer"
scheme   semantic versioning
2.1.0   runtime >=20.0.0
3.0.0   runtime >=22.0.0
```
