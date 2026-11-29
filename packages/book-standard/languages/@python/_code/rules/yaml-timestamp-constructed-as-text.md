---
level: must
fact-type: parse-parses-value
about: {role: from, concept: yaml-document}
with: []
tightens: null
---

Every YAML timestamp in a **YAML document** the **code** parses, an explicitly tagged one included, is constructed as **text**, never as a `date` or a `datetime`.

## Why

YAML 1.2's core schema has no timestamp, yet the Python loaders in common use still build a `!!timestamp` tag as a `date` or a `datetime`, so a value its writer tagged reaches the program built by the loader's rules, not by the program's own parse — YAML 1.2.

It builds on `reader-resolves-scalars-by-the-core-schema`.

## Examples

```py title="Avoid"
def load_price_list(text: str) -> object:
    return yaml.safe_load(text)  # valid_from: 2026-01-01 arrives as a date
```

```py title="Prefer"
class _TextTimestampLoader(yaml.SafeLoader):
    pass


_TextTimestampLoader.add_constructor(
    "tag:yaml.org,2002:timestamp",
    _TextTimestampLoader.construct_yaml_str,
)


def load_price_list(text: str) -> object:
    return yaml.load(text, Loader=_TextTimestampLoader)
```
