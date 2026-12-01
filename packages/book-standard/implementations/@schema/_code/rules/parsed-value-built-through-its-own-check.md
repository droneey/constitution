---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: value
with: []
tightens: invariant-checked-at-construction
---

Every **schema** builds a **value** that keeps an **invariant** only through that **value**'s own check. It never restates the check nor defines the **value** a second time.

## Why

A check copied into a schema drifts from the value's own, and a second definition of the value skips it, so the schema accepts values the program refuses — a single source of truth.

## Examples

```py title="Avoid"
class OrderLineDto(BaseModel):
    model_config = ConfigDict(extra="ignore", frozen=True)

    sku: Annotated[str, Field(pattern=r"^[A-Z]{3}-\d{4}$")]
```

```py title="Prefer"
class OrderLineDto(BaseModel):
    model_config = ConfigDict(extra="ignore", frozen=True)

    sku: Sku

    @field_validator("sku", mode="before")
    @classmethod
    def _build_sku(cls, value: str) -> Sku:
        return parse_sku(value)
```
