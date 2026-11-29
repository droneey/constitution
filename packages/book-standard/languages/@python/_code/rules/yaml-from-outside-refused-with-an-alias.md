---
level: must
fact-type: parse-parses-value
about: {role: from, concept: yaml-document}
with: []
tightens: null
---

Every **YAML document** from outside the **program** that holds an alias is refused before any **value** is built from it.

## Why

The Python loaders in common use build an alias as one more reference to the value it names, so a document of a few nested aliases loads small and passes every check of its size, then grows into more data than the program can hold once code walks or writes the value.

It builds on `alias-expansion-bounded`.

## Examples

```py title="Avoid"
def read_order_import(text: str) -> object:
    return yaml.safe_load(text)
```

```py title="Prefer"
def read_order_import(text: str) -> object:
    events = yaml.parse(text, Loader=yaml.SafeLoader)
    if any(isinstance(event, yaml.AliasEvent) for event in events):
        raise YamlAliasRefusedError

    return yaml.load(text, Loader=_TextTimestampLoader)
```
