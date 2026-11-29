---
level: should
fact-type: diagnostic-written-in-format
about: {role: diagnostic, concept: log}
with: []
tightens: log-output-structured-in-production
---

Every chain a **log** passes in production ends in `dict_tracebacks` and `JSONRenderer`.

## Why

Without `dict_tracebacks` a JSON line carries its traceback as one escaped string, which a collector cannot read as fields.

## Examples

```py title="Avoid"
renderers: list[Processor] = [format_exc_info, KeyValueRenderer()]
```

```py title="Prefer"
renderers: list[Processor] = (
    [ConsoleRenderer()]
    if settings.log_format is LogFormat.CONSOLE
    else [dict_tracebacks, JSONRenderer()]
)
```
