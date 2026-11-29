---
level: must
fact-type: code-uses-value
about: {role: code, concept: code}
with: []
tightens: null
---

No **code** changes `sys.path`.

## Why

Code that changes `sys.path` makes a module import one way in the program and another in the specs or a tool, or shadows an installed package with a file of the working folder.

## Examples

```py title="Avoid"
def load_payment_plugin(name: str) -> ModuleType:
    sys.path.append("/opt/shop/plugins")

    return importlib.import_module(name)
```

```py title="Prefer"
def load_payment_plugin(name: str) -> object:
    (plugin,) = entry_points(group="shop.payment_plugins", name=name)

    return plugin.load()
```
