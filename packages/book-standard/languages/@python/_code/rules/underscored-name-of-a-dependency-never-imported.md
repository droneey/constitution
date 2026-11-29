---
level: must
fact-type: code-imports-dependency
about: {role: dependency, concept: dependency}
with: []
tightens: dependency-reached-through-its-published-entries
---

No **code** imports, from another **package**, a **dependency** or one of the **repository**'s own, a **module** or a **name** whose **path** has a segment that opens with `_`. Exempt: a **name** that opens and ends with two underscores, such as `__version__`, and a **name** its **package** documents as public, such as `os._exit` or a protocol of `_typeshed`.

## Why

A leading underscore is Python's mark of what a package keeps to itself, so code that imports such a name breaks at an update that changed it without notice.

## Examples

```py title="Avoid"
from httpx._exceptions import HTTPStatusError


def check_is_missing(error: HTTPStatusError) -> bool:
    return error.response.status_code == HTTPStatus.NOT_FOUND
```

```py title="Prefer"
from httpx import HTTPStatusError


def check_is_missing(error: HTTPStatusError) -> bool:
    return error.response.status_code == HTTPStatus.NOT_FOUND
```
