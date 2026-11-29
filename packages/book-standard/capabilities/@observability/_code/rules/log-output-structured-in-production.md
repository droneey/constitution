---
level: should
fact-type: diagnostic-written-in-format
about: {role: diagnostic, concept: log}
with: []
tightens: null
---

Every **log** is written as one structured object per record in production, a form a **setting** read at the **program**'s start chooses.

## Why

A collector cannot parse lines meant for a person, so a log written as such lines in production reaches its collector as text it cannot search.

## Examples

```pseudo title="Avoid"
# root/logging
let logger = createLogger({ sink: readableLinesSink(stdout) })  # lines in production too
```

```pseudo title="Prefer"
# root/logging
let sinks = { structured: jsonLinesSink, readable: readableLinesSink }

let logger = createLogger({ sink: sinks[config.logFormat](stdout) })
```
