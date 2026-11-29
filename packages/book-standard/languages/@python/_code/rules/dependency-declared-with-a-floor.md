---
level: should
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: dependency}
with: [distribution]
tightens: manifest-declares-dependencies-by-range
---

Every **dependency** of a **distributed package** is declared with a `>=` floor.

## Why

A floor lets the consumer's resolver take any later release the other packages accept, while a pin or a narrow range leaves it no version that satisfies every package.

## Examples

```toml title="Avoid"
[project]
name = "acme-invoices"
dependencies = ["httpx==0.28.1", "pydantic~=2.11.3"]
```

```toml title="Prefer"
[project]
name = "acme-invoices"
dependencies = ["httpx>=0.28", "pydantic>=2.11"]
```
