---
level: must
fact-type: process-receives-value
about: {role: process, concept: process}
with: []
tightens: null
---

Every stop signal of a **server**'s **host** reaches the **server**'s own **process**. No wrapper stands between them, such as a shell, a script runner or a supervisor. Exempt: a stop signal each of whose wrappers forwards every signal to the **process** and waits for it to exit.

## Why

A signal a wrapper swallows never starts the clean stop, and the host kills the process when its grace runs out.

## Examples

```dockerfile title="Avoid"
USER 10001
# npm takes SIGTERM and never passes it on
CMD ["npm", "run", "start"]
```

```dockerfile title="Prefer"
USER 10001
CMD ["node", "dist/main.js"]
```
