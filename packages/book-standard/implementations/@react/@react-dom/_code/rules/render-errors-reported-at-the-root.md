---
level: must
fact-type: failure-reaches-code
about:
  role: failure
  concept: render-error
with: []
tightens: null
---

Every **render error**, one an **error boundary** catches included,
reaches the **React root**'s **handlers**, `onUncaughtError`,
`onCaughtError` and `onRecoverableError`, and only them:
an **error boundary** renders the **failure** and reports nothing itself.

## Why

A boundary that also reports makes one render error look like two,
and one it misses goes unreported; the root sees every render error,
the ones a boundary catches included.

## Examples

```tsx title="Avoid"
export class ScreenBoundary extends Component<ScreenBoundaryProps, ScreenBoundaryState> {
  state: ScreenBoundaryState = { hasFailed: false };

  static getDerivedStateFromError(): ScreenBoundaryState {
    return { hasFailed: true };
  }

  componentDidCatch(error: Error): void {
    errorReporter.report(error);
  }

  render(): ReactNode {
    return this.state.hasFailed ? <ScreenFailure /> : this.props.children;
  }
}
```

```tsx title="Prefer"
// src/main.tsx
createRoot(container, {
  onUncaughtError: (error, info) => errorReporter.report(error, info),
  onCaughtError: (error, info) => errorReporter.report(error, info),
  onRecoverableError: (error, info) => errorReporter.report(error, info),
}).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```
