---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: shipped-artefact}
with: []
tightens: null
---

No **shipped artefact** holds a **secret**.

## Why

A shipped artefact is copied to every place it is installed or served, with weaker access than the data it came from.

## Examples

```pseudo title="Avoid"
# build of the web bundle
bundle.define("PAYMENTS_API_KEY", environment.PAYMENTS_API_KEY)
```

```pseudo title="Prefer"
# build of the web bundle
bundle.define("PAYMENTS_PUBLIC_KEY", environment.PAYMENTS_PUBLIC_KEY)
```
