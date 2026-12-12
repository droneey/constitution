---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: dependency
with: []
tightens: null
---

Every **dependency** deprecated as a whole is replaced by its successor,
another **package** or the project's own **code**.
Every version the project pins,
of a **dependency** or of an **outside system** the **program** calls,
is replaced before the end of support its provider announced.

## Why

A deprecated package gets no more fixes, so its next vulnerability stays open,
and a version whose support ends gets none either or stops answering,
so a replacement that ships after that date ships into an outage.

## Examples

```text title="Avoid"
$ install
warn: http-request 2.88.2 is
  deprecated as a whole
```

```text title="Prefer"
manifest
- http-request  2.88.2
+ http-client   6.21.0
```

```text title="Avoid"
provider notice: geo-api 2024-06 ends support on 2026-12-31
settings
  geoApiVersion: 2024-06   # still pinned on 2027-01-02
```

```text title="Prefer"
provider notice: geo-api 2024-06 ends support on 2026-12-31
settings
- geoApiVersion: 2024-06
+ geoApiVersion: 2026-03   # shipped 2026-11-20
```
