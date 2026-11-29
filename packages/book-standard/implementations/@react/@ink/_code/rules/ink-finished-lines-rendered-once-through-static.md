---
level: should
fact-type: code-performs-effect
about: {role: code, concept: ink-tree}
with: []
tightens: null
---

Every **Ink tree** that reports progress renders each line it is done with through `<Static>`, and redraws only the part still in progress.

## Why

Ink redraws its whole frame on each update, so a log kept in the frame flickers, grows past the terminal's height and scrolls away half drawn, while `<Static>` writes each such line once above it.

It builds on `progress-printed-as-it-goes`.

## Examples

```tsx title="Avoid"
export const SyncProgress = ({ synced, current }: SyncProgressProps): ReactElement => (
  <Box flexDirection="column">
    {synced.map((order) => (
      <Text key={order.id}>{order.number}</Text>
    ))}
    <Spinner label={current.number} />
  </Box>
);
```

```tsx title="Prefer"
export const SyncProgress = ({ synced, current }: SyncProgressProps): ReactElement => (
  <>
    <Static items={synced}>{(order) => <Text key={order.id}>{order.number}</Text>}</Static>
    <Spinner label={current.number} />
  </>
);
```
