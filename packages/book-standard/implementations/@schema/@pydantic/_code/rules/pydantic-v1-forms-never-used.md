---
level: must
fact-type: artefact-reaches-artefact
about: {role: reacher, concept: pydantic-model}
with: []
tightens: deprecated-form-never-used
---

Every **pydantic model** uses only pydantic 2's forms, never pydantic 1's. The first are such as `model_config = ConfigDict(...)`, `field_validator` and `model_validator`, `model_validate` and `model_validate_json`, `model_dump` and `model_dump_json`, and `model_copy`; the second such as a nested `class Config`, `validator`, `root_validator`, `parse_obj`, `parse_raw`, `dict()`, `json()`, `copy()` and the `pydantic.v1` **module**.

## Why

Code on the old forms breaks when pydantic removes them, as it deprecated them to do.

## Examples

```py title="Avoid"
class CartDto(BaseModel):
    class Config:
        extra = "ignore"
        frozen = True

    lines: list[CartLineDto]


cart = CartDto.parse_raw(body)
```

```py title="Prefer"
class CartDto(BaseModel):
    model_config = ConfigDict(extra="ignore", frozen=True)

    lines: list[CartLineDto]


cart = CartDto.model_validate_json(body)
```
