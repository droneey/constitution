---
level: must
fact-type: code-calls-code
about: {role: caller, concept: program}
with: []
tightens: null
---

Every **program**'s **logging facade** is its **language**'s standard logger, wherever its ecosystem commonly uses that logger.

## Why

The standard logger is the one the language's libraries and tools already write to and configure, so a facade of another kind splits the program's diagnostics from theirs.

## Examples

```python title="Avoid"
# orders/charge.py
from loguru import logger

logger.info("charging {}", payment_id)
```

```python title="Prefer"
# orders/charge.py
import logging

logger = logging.getLogger(__name__)
logger.info("charging", extra={"payment_id": payment_id})
```
