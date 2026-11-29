---
level: must
fact-type: parse-reads-shape
about: {role: shape, concept: cross-version-shape}
with: []
tightens: shape-written-across-versions-parsed-tolerantly
---

Every **pydantic model** of a **shape written across versions**, such as a stored record or a message between the **program**'s instances, keeps `extra='ignore'` and leaves `strict` off.

## Why

A strict model of a shape two versions of the program write breaks the older one, during a deploy or a rollback, on the first field the newer adds.

## Examples

```py title="Avoid"
class OrderRecord(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, frozen=True)

    order_id: UUID
    status: str
```

```py title="Prefer"
class OrderRecord(BaseModel):
    model_config = ConfigDict(frozen=True)

    order_id: UUID
    status: str
```
