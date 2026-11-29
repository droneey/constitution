---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: mutant}
with: []
tightens: null
---

Every **mutant** the **code** keeps is marked on its line by `# pragma: no mutate`. Such a **mutant** is an equivalent one, or one in **text** only a **person** reads where the **configuration** does not leave that **text** out, an **error**'s message included; none is marked by the pragma's `block`, `start` and `end`, `function` or `class` forms, nor by `do_not_mutate` over a **file** of logic.

## Why

The pragma names no mutator, so its line is the narrowest mark mutmut has, and its other forms reach a whole block, function, class or file; an error's text has no line a pattern can tell, since the linter has it assigned to a variable before the `raise`, a pattern over `raise` would leave out the error's other arguments too, and one over `super().__init__(` the arguments a framework's base takes as behaviour.

## Examples

```py title="Avoid"
def export_invoices(invoices: Iterable[Invoice], sink: InvoiceSink) -> None:
    # pragma: no mutate start  # Why: the batch size changes no result
    for batch in itertools.batched(invoices, 500):
        sink.write(batch)
    # pragma: no mutate end
```

```py title="Prefer"
def export_invoices(invoices: Iterable[Invoice], sink: InvoiceSink) -> None:
    for batch in itertools.batched(invoices, 500):  # pragma: no mutate  # Why: the batch size changes no result
        sink.write(batch)
```
