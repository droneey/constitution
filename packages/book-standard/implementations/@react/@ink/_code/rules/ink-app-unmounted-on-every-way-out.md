---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: ink-app}
with: []
tightens: resource-released-on-every-path
---

Every **Ink app** is unmounted on every **way out** of the **program**, a **failure**'s included.

## Why

An app left mounted keeps standard input in raw mode and the cursor hidden, so the terminal stays broken after the program ends.

## Examples

```tsx title="Avoid"
const app = render(<SyncProgress events={events} />, { stdout: process.stderr });

await syncOrders(command, events);
app.unmount();
```

```tsx title="Prefer"
const app = render(<SyncProgress events={events} />, { stdout: process.stderr });

try {
  await syncOrders(command, events);
} finally {
  app.unmount();
}
```
