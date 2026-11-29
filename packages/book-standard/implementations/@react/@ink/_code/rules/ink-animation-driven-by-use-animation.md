---
level: should
fact-type: code-calls-code
about: {role: caller, concept: ink-animation}
with: []
tightens: null
---

Every **Ink animation** runs on `useAnimation`, never on a timer of its own.

## Why

A timer of a component's own redraws the frame at a pace of its own, while Ink's animations share one timer and redraw the frame once for all of them.

## Examples

```tsx title="Avoid"
export const Spinner = ({ isReducedMotion }: SpinnerProps): ReactElement => {
  const theme = useTheme();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (isReducedMotion) {
      return;
    }

    const timer = setInterval(
      () => setFrame((current) => current + 1),
      theme.motion.spin.standard.duration,
    );

    return () => clearInterval(timer);
  }, [isReducedMotion, theme]);

  return <Text>{spinnerFrames[frame % spinnerFrames.length]}</Text>;
};
```

```tsx title="Prefer"
export const Spinner = ({ isReducedMotion }: SpinnerProps): ReactElement => {
  const theme = useTheme();
  const { frame } = useAnimation({
    interval: theme.motion.spin.standard.duration,
    isActive: !isReducedMotion,
  });

  return <Text>{spinnerFrames[frame % spinnerFrames.length]}</Text>;
};
```
