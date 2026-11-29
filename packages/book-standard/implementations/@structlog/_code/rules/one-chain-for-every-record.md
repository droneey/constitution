---
level: must
fact-type: diagnostic-written-through-artefact
about: {role: diagnostic, concept: log}
with: []
tightens: null
---

Every record of the **log** passes one structlog chain over the **standard library**. The one handler on the root logger formats with a `structlog.stdlib.ProcessorFormatter` whose `foreign_pre_chain` runs the same processors, `ExtraAdder` among them.

## Why

`foreign_pre_chain` is what runs the processors over a record a library or the server wrote through the standard logger; without it, those records skip them.

It builds on `log-record-passes-one-pipeline`.

## Examples

```py title="Avoid"
structlog.configure(processors=[merge_contextvars, add_log_level, mask_secrets, JSONRenderer()])
logging.basicConfig(level=logging.INFO)
```

```py title="Prefer"
shared_processors: list[Processor] = [merge_contextvars, add_log_level, ExtraAdder(), mask_secrets]

formatter = ProcessorFormatter(
    foreign_pre_chain=shared_processors,
    processors=[ProcessorFormatter.remove_processors_meta, dict_tracebacks, JSONRenderer()],
)
handler = logging.StreamHandler()
handler.setFormatter(formatter)
logging.getLogger().addHandler(handler)
```
