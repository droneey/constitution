---
level: must
fact-type: activity-changes-artefact
about: {role: artefact, concept: host-setting}
with: []
tightens: null
---

While the **program** runs, every **setting its host hands** it changes only where its **declaration** allows it. One that sized or opened something at start, such as a pool, a listening **address** or a storage **path**, takes a restart.

## Why

A setting changed under something it sized or opened at start leaves that thing as it was while the program reports the new value.

## Examples

```pseudo title="Avoid"
# infrastructure/config
let Config = {
  databasePoolSize: live(PositiveInteger),  # the pool was sized at start
  ratePerKilo: live(Money)
}
```

```pseudo title="Prefer"
# infrastructure/config
let Config = {
  databasePoolSize: PositiveInteger,
  ratePerKilo: live(Money)
}
```
