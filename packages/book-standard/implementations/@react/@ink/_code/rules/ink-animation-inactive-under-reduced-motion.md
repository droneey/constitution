---
level: must
fact-type: code-uses-value
about: {role: code, concept: ink-animation}
with: []
tightens: null
---

While the **run** asks for reduced **motion**, through the option or **setting** the **program** declares for it, every **Ink animation** is inactive: its `useAnimation` is given `isActive: false`.

## Why

An animation left active keeps moving after the person asked for stillness, and one setting given to every animation stops them all.

It builds on `reduced-motion-honoured`.

## Examples

```tsx title="Avoid"
export const Spinner = ({ isReducedMotion }: SpinnerProps): ReactElement => {
  const theme = useTheme();
  const { frame } = useAnimation({ interval: theme.motion.spin.standard.duration });

  return <Text>{isReducedMotion ? '' : spinnerFrames[frame % spinnerFrames.length]}</Text>;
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
