---
level: must
fact-type: code-runs-work
about: {role: runner, concept: program}
with: []
tightens: null
---

Every `CMD` and `ENTRYPOINT`, which starts the image's **program**, is written in the exec form.

## Why

In the shell form a shell is the first process and swallows the stop signal, so every stop waits for the kill timeout.

It states for its own case what stopping-program-ends-its-work-in-flight demands in general; that rule stays in `_code`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```dockerfile title="Avoid"
ENTRYPOINT node dist/orders-server.js
```

```dockerfile title="Prefer"
ENTRYPOINT ["node", "dist/orders-server.js"]
```
