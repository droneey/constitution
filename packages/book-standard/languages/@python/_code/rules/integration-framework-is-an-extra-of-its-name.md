---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: framework}
with: [distribution]
tightens: integration-framework-an-optional-dependency
---

Every **framework** a **distributed package** integrates into is an extra of the **framework**'s **name** in `[project.optional-dependencies]`.

## Why

A framework declared as a plain dependency is installed by every consumer, those who never use its integration included, while an extra comes only with `<package>[<framework>]`.

## Examples

```toml title="Avoid"
[project]
name = "acme-money"
dependencies = ["django>=5.2"]
```

```toml title="Prefer"
[project]
name = "acme-money"
dependencies = []

[project.optional-dependencies]
django = ["django>=5.2"]
```
