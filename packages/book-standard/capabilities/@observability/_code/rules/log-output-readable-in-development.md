---
level: should
fact-type: diagnostic-written-in-format
about: {role: diagnostic, concept: log}
with: []
tightens: null
---

Every **log** is written as readable lines in development, a form a **setting** read at the **program**'s start chooses.

## Why

A person cannot read objects meant for a collector, so a log written as such objects in development hides the record its developer looks for.

## Examples

```pseudo title="Avoid"
# root/logging
let logger = createLogger({ sink: jsonLinesSink(stdout) })  # objects in development too
```

```pseudo title="Prefer"
# root/logging
let sinks = { structured: jsonLinesSink, readable: readableLinesSink }

let logger = createLogger({ sink: sinks[config.logFormat](stdout) })
```
