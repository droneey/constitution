---
level: must
fact-type: code-declares-declaration
about: {role: declaration, concept: declaration}
with: []
tightens: null
---

Every **declaration** of a generic **class**, **function** or **type** alias declares its **type** **parameters** in its own header, never through `TypeVar`, `Generic` or `TypeAlias`.

## Why

A type parameter declared through `TypeVar` sits at module level, apart from the generic that uses it, where a reader must look up its bound and its variance and any other declaration of the module can reach it, while every Python this chapter supports has the header form — PEP 695.

## Examples

```py title="Avoid"
T = TypeVar("T")


@dataclass(frozen=True, slots=True, kw_only=True)
class Page(Generic[T]):
    items: tuple[T, ...]
    next_cursor: Cursor | None
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class Page[T]:
    items: tuple[T, ...]
    next_cursor: Cursor | None
```
