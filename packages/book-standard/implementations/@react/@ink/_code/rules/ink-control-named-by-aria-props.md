---
level: must
fact-type: artefact-has-name
about: {role: artefact, concept: control}
with: []
tightens: every-control-has-an-accessible-name
---

Every **control** or status an **Ink tree** renders, such as a choice, a check, a **field**, a progress bar or a spinner, carries an `aria-label` wherever its **text** alone does not say what it is.

## Why

In Ink's screen-reader mode these props are what is read out, so without a label a person who cannot see the frame never learns the name of a control whose text does not give it — WCAG 2.2, Name, Role, Value.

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
