---
level: must
fact-type: parse-parses-value
about: {role: from, concept: from-outside}
with: []
tightens: null
---

No **value from outside** is unpickled: it is never read by a loader that builds objects from what it names, such as `pickle`, `marshal`, `shelve` or any loader built on them, a loader of a model's weights that allows unpickling included.

## Why

Unpickling calls whatever the data names, so a crafted file runs code with the program's rights.

## Examples

```py title="Avoid"
def read_cart(body: bytes) -> Cart:
    return pickle.loads(body)
```

```py title="Prefer"
def read_cart(body: bytes) -> Cart:
    return parse_cart(json.loads(body))
```
