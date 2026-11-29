---
level: must
fact-type: parse-reads-shape
about: {role: shape, concept: shape}
with: []
tightens: other-partys-shape-parsed-tolerantly
---

Every **pydantic model** of a **shape** another party owns keeps `extra='ignore'`, never `extra='forbid'`.

## Why

A model that refuses an unknown key breaks on the next release of the party that owns the shape, as soon as it adds a field the program never reads.

## Examples

```py title="Avoid"
class StripeChargeDto(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    id: str
    amount: int
    status: str
```

```py title="Prefer"
class StripeChargeDto(BaseModel):
    model_config = ConfigDict(extra="ignore", frozen=True)

    id: str
    amount: int
    status: str
```
