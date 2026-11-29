---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: package}
with: [workspace]
tightens: null
---

Every Python **package**, such as one of a **language workspace**, reads another **package**'s data through that **package**'s **import package**: it imports the **import package** and reads through `importlib.resources.files()` of it, never by a **path** or by the **package**'s **name** in a **string**.

## Why

A path reaches the data only where the working tree lays it out, so the installed package misses it, and a name in a string hides the dependency from the checker of declared dependencies.

It builds on `file-lives-once-across-units`.

## Examples

```py title="Avoid"
_VAT_RATES: Final = Path(__file__).parents[3] / "tax/src/acme_tax/data/vat_rates.csv"


def read_vat_rates() -> str:
    return _VAT_RATES.read_text(encoding="utf-8")
```

```py title="Prefer"
from importlib.resources import files

import acme_tax


def read_vat_rates() -> str:
    return files(acme_tax).joinpath("data/vat_rates.csv").read_text(encoding="utf-8")
```
