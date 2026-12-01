---
level: must
fact-type: parse-reads-shape
about:
  role: shape
  concept: shape
with: []
tightens: own-shape-parsed-strictly
---

Every **pydantic model** of a **shape** the **program** owns sets `ConfigDict(extra='forbid', strict=True)`. Each **value** whose outside form is a **string**, such as a `UUID`, a `datetime`, a `date`, a `Decimal` or an **enumeration**, sets `Field(strict=False)` on its own **type**, whether it is a field or an item or key of a field's **collection**, as `list[Annotated[UUID, Field(strict=False)]]` does. Exempt: a model of a **shape** that another version of the **program** also writes, such as a stored record or a message between its instances.

## Why

Pydantic otherwise drops an unknown key and converts a value of another type, so the program's own shape passes with what the program does not know; `extra='forbid'` fails on the key and `strict=True` on the value; a server framework that parses a body after decoding its JSON hands strict mode the string that is the JSON form of such a value, which it refuses, so that value alone stays lax; `Field(strict=False)` on a collection reaches none of its items, which keep the model's strict mode.

## Examples

```py title="Avoid"
class PlaceOrderBody(BaseModel):
    model_config = ConfigDict(frozen=True)

    cart_id: UUID
    quantity: int
```

```py title="Prefer"
class PlaceOrderBody(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, frozen=True)

    cart_id: Annotated[UUID, Field(strict=False)]
    quantity: int
```
