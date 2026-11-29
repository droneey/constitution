---
level: must
fact-type: value-built-by-code
about: {role: value, concept: value}
with: []
tightens: parsed-value-built-through-its-own-check
---

Every **pydantic model** builds a **value** that keeps an **invariant** through the **value**'s **dataclass**, in a validator run before its field's **parse**. That validator is a `BeforeValidator` or a `field_validator` in `mode="before"`, on a field typed as the **value**.

## Why

A validator that checks the invariant itself, or a field typed by a second definition of the value, drifts from the dataclass's own check, so the model accepts values the program refuses, and pydantic's own parse of a field typed as the dataclass reads it as an object of the dataclass's fields, so it refuses the wire form the value's own parser reads before any later validator sees it — a single source of truth.

## Examples

```py title="Avoid"
class RefundBody(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, frozen=True)

    amount: Annotated[Decimal, Field(strict=False, gt=0, decimal_places=2)]
```

```py title="Prefer"
class RefundBody(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, frozen=True)

    amount: RefundAmount

    @field_validator("amount", mode="before")
    @classmethod
    def _build_amount(cls, value: str) -> RefundAmount:
        return parse_refund_amount(value)
```
