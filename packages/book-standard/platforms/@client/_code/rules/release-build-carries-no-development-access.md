---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: device-program
with: []
tightens: null
---

Every release build of a **device program** carries no development **access**: no development menu,
no connection to a development server,
and no flag or **setting** that lets a debugger attach to the **program**.

## Why

Each of these lets whoever holds the device read the program's memory,
change its code or read its traffic.

## Examples

```ts title="Avoid"
const window = new BrowserWindow({
  webPreferences: { devTools: true }, // shipped in the release build
});
```

```ts title="Prefer"
const window = new BrowserWindow({
  webPreferences: { devTools: !app.isPackaged },
});
```
