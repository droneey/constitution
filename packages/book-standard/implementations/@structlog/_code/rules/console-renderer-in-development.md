---
level: should
fact-type: diagnostic-written-in-format
about: {role: diagnostic, concept: log}
with: []
tightens: log-output-readable-in-development
---

Every chain a **log** passes in development ends in `ConsoleRenderer`.

## Why

A chain that ends in JSON in development writes objects a person reads only with a tool. Of the renderers that write one line per event, `KeyValueRenderer` puts a traceback on that line as one escaped string. `ConsoleRenderer` writes each event as a readable line and lays its traceback out below it.

## Examples

```py title="Avoid"
renderers: list[Processor] = [dict_tracebacks, JSONRenderer()]
```

```py title="Prefer"
renderers: list[Processor] = (
    [ConsoleRenderer()]
    if settings.log_format is LogFormat.CONSOLE
    else [dict_tracebacks, JSONRenderer()]
)
```
