---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: resource}
with: []
tightens: scoped-resource-released-by-the-scoped-form
---

Every **resource** among a number that one block of **code** acquires, known only at **run** time, is held through `contextlib.ExitStack` or `AsyncExitStack`.

## Why

A resource released by a call written after its use leaks when a failure or a cancellation leaves the block first, while the block's exit releases it however the block is left.

## Examples

```py title="Avoid"
def merge_price_lists(paths: Sequence[Path]) -> str:
    files = [path.open(encoding="utf-8") for path in paths]
    merged = "".join(file.read() for file in files)
    for file in files:
        file.close()  # skipped when a read fails
    return merged
```

```py title="Prefer"
def merge_price_lists(paths: Sequence[Path]) -> str:
    with ExitStack() as stack:
        files = [stack.enter_context(path.open(encoding="utf-8")) for path in paths]
        return "".join(file.read() for file in files)
```
