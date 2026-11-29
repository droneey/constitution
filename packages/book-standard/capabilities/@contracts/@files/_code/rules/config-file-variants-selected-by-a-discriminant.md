---
level: must
fact-type: value-has-type
about: {role: value, concept: config-file-section}
with: []
tightens: illegal-state-unrepresentable
---

Every **section of the config file** that takes several forms is a union selected by a discriminant field.

## Why

A section whose forms share one bag of optional fields accepts mixes no form allows, and a wrong one fails mid-run, or never, instead of on read with the field named — make illegal states unrepresentable.

## Examples

```pseudo title="Avoid"
let storageSchema = closed {
  bucket: optional string,
  region: optional string,
  path: optional string,
}
```

```pseudo title="Prefer"
let storageSchema = union by "kind" {
  closed { kind: "bucket", bucket: string, region: string },
  closed { kind: "disk", path: string },
}
```
