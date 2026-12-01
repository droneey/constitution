---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: component
with: []
tightens: null
---

Every **component** and **React hook** is compiled by the React Compiler, and no **code** memoises by hand with `useMemo`, `useCallback` or `memo`. Exempt: one the Compiler cannot compile, marked `'use no memo'` with a **comment** that says why; and a hand-written memo whose identity an effect, a library the Compiler skips, or profiler **evidence** needs, stated in its **suppression**.

## Why

A component the Compiler skips is memoised by nobody, and hand-written memoisation goes stale unseen — React Compiler.

## Examples

```ts title="Avoid"
// vite.config.ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
  ],
});
```

```ts title="Prefer"
// vite.config.ts
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
});
```

```tsx title="Avoid"
export const CartLines = ({ lines, onRemove }: CartLinesProps): ReactElement => {
  const total = useMemo(() => sumLines(lines), [lines]);
  const remove = useCallback((lineId: LineId) => onRemove(lineId), [onRemove]);

  return <LineList lines={lines} total={total} onRemove={remove} />;
};
```

```tsx title="Prefer"
export const CartLines = ({ lines, onRemove }: CartLinesProps): ReactElement => (
  <LineList lines={lines} total={sumLines(lines)} onRemove={onRemove} />
);
```
