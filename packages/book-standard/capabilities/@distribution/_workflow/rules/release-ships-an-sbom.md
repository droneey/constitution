---
level: should
fact-type: release-carries-artefact
about:
  role: release
  concept: release-of-a-distributed-package
with: []
tightens: null
---

Every **release of a distributed package** ships a software bill of materials, in SPDX or CycloneDX,
that lists what the **package** contains.

## Why

Without it a user cannot tell whether a newly published vulnerability reaches them,
and the EU's Cyber Resilience Act asks the maker to keep one with the technical documentation.

## Examples

```text title="Avoid"
release price-kit 2.2.0
└── price-kit-2.2.0.package
```

```text title="Prefer"
release price-kit 2.2.0
├── price-kit-2.2.0.package
└── price-kit-2.2.0.cdx.json   CycloneDX bill of materials
```
