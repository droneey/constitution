---
level: must
fact-type: occurrence-causes-occurrence
about: {role: consequence, concept: run}
with: []
tightens: null
---

When its **person** presses Ctrl-C, every **Ink app** ends the **run** as an interrupt, through the **program**'s own stopping and with the interrupt's **exit code**. Every **Ink app** that reads keys is rendered with `exitOnCtrlC` set to `false`.

## Why

With standard input in raw mode, Ctrl-C reaches Ink as a key and no signal is sent, and Ink's default answer unmounts the app as if its work were done, so the run exits as a success.

## Examples

```tsx title="Avoid"
render(<OrderPicker orders={orders} onPick={onPick} />, { stdout: process.stderr });
```

```tsx title="Prefer"
// order-picker.hooks.ts
export const useInterrupt = (onInterrupt: () => void): void => {
  useInput((input, key) => {
    if (key.ctrl && input === 'c') {
      onInterrupt();
    }
  });
};

// pick-order.tsx
render(<OrderPicker orders={orders} onPick={onPick} onInterrupt={stop.interrupt} />, {
  stdout: process.stderr,
  exitOnCtrlC: false,
});
```
