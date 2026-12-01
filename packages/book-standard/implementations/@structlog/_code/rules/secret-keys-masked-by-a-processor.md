---
level: must
fact-type: code-lies-in-code
about:
  role: part
  concept: telemetry-pipelines-mask
with: []
tightens: null
---

The **telemetry pipeline's mask** is a processor of the chain, between `ExtraAdder` and the **renderer**, that walks the **event**'s nested maps.

## Why

A mask placed after the renderer meets text, and one outside the chain misses the records of the libraries, so a secret under a nested key reaches the output, and one before `ExtraAdder` misses every field passed in `extra`; a processor between them sees every event as a map, the foreign ones included, and the renderer writes only what it leaves.

## Examples

```py title="Avoid"
logger.info("charge sent", extra={"card": mask_card(card), "customer_id": customer.id})
```

```py title="Prefer"
def mask_secrets(logger: WrappedLogger, method_name: str, event: EventDict) -> EventDict:
    return mask_by_key(event, secret_keys=SECRET_KEYS)


shared_processors: list[Processor] = [merge_contextvars, add_log_level, ExtraAdder(), mask_secrets]
```
