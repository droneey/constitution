---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: dependency
with: []
tightens: null
---

Every **dependency** runs **code** as it is installed or built only when it is listed by **name**
as allowed to.

## Why

An install script runs with the developer's rights before anyone reviews what it does.

## Examples

```text title="Avoid"
$ install
ran 214 install scripts
```

```text title="Prefer"
$ install
ran the install script of
  image-codec, listed as allowed
skipped 213 install scripts
```
