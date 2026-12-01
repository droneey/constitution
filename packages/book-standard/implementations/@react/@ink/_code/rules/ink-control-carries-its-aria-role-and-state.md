---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: control
with: []
tightens: null
---

Every **control** or status an **Ink tree** renders, such as a choice, a check, a **field**, a progress bar or a spinner, carries the `aria-role` and `aria-state` Ink offers for it.

## Why

In Ink's screen-reader mode these props are what is read out, so without them a person who cannot see the frame never learns the role and the state of the control — WCAG 2.2, Name, Role, Value.

## Examples

```tsx title="Avoid"
export const GiftWrapCheck = ({ isChecked }: GiftWrapCheckProps): ReactElement => (
  <Box>
    <Text>{isChecked ? '[x]' : '[ ]'} </Text>
    <Text>{t`Gift wrap`}</Text>
  </Box>
);
```

```tsx title="Prefer"
export const GiftWrapCheck = ({ isChecked }: GiftWrapCheckProps): ReactElement => (
  <Box aria-role="checkbox" aria-state={{ checked: isChecked }} aria-label={t`Gift wrap`}>
    <Text aria-hidden>{isChecked ? '[x]' : '[ ]'} </Text>
    <Text>{t`Gift wrap`}</Text>
  </Box>
);
```
