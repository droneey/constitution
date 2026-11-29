---
level: should
fact-type: failure-carried-by-value
about: {role: carrier, concept: error}
with: []
tightens: null
---

Where a known **subcommand** or **flag** is close to an unknown one typed, every such usage **error** names the closest known one.

## Why

A person who mistyped learns the right name from the error itself, where an error that names nothing sends them to the help to find it.

## Examples

```text title="Avoid"
$ shop ordrs list
error: unknown command 'ordrs'
```

```text title="Prefer"
$ shop ordrs list
error: unknown command 'ordrs'
(Did you mean orders?)
```
