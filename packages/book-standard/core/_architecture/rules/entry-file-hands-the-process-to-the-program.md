---
level: should
fact-type: code-calls-code
about:
  role: caller
  concept: entry-file
with: []
tightens: null
---

Every **entry file** takes from the root's **surface** the one **function**
that runs the **program** from that **entry file**.
It hands that **function** what the **process** gives — its arguments,
its **environment variables**, its streams —
or what the **host** that calls the **entry file** hands over, and ends with what it returns.
Exempt: an **entry file** a **framework**'s **chapter** fixes.

## Why

An entry file is left out of the specs,
so a decision made in it is proven by none and fails first in production — Humble Object.

## Examples

```pseudo title="Avoid"
# main
import { runCli } from "root"

let args = process.args

if args is empty then
  process.exit(runCli({ args: ["--help"], env: process.env, streams: process.streams }))

process.exit(runCli({ args, env: process.env, streams: process.streams }))
```

```pseudo title="Prefer"
# main
import { runCli } from "root"

process.exit(runCli({ args: process.args, env: process.env, streams: process.streams }))
```
