---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: pydantic-model}
with: []
tightens: null
---

Every **pydantic model** sets `frozen=True` in its `ConfigDict`.

## Why

A pydantic model that can change after its parse holds a value its check never saw, and every holder of it sees the change.

It builds on `value-immutable-by-default`.

## Examples

```py title="Avoid"
class ShipmentDto(BaseModel):
    model_config = ConfigDict(extra="ignore")

    tracking_number: str
```

```py title="Prefer"
class ShipmentDto(BaseModel):
    model_config = ConfigDict(extra="ignore", frozen=True)

    tracking_number: str
```
