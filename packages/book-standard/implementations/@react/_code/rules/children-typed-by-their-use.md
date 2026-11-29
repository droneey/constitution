---
level: must
fact-type: value-has-type
about: {role: value, concept: children}
with: []
tightens: null
---

Every slot's or container **component**'s **children** are typed by what it does with them: a slot that keeps control of its **element** takes a `ReactElement`, a container **component** takes `ReactNode`, and a render-prop slot takes `(children, …data) => ReactElement`.

## Why

A slot typed wider than it handles accepts a string or a list it cannot control, and its caller learns of it when it fails at run time instead of from the compiler.

## Examples

```tsx title="Avoid"
type TooltipProps = {
  label: string;
  children: ReactNode;
};

export const Tooltip = ({ label, children }: TooltipProps): ReactElement =>
  cloneElement(children as ReactElement, { 'aria-label': label });
```

```tsx title="Prefer"
type TooltipProps = {
  label: string;
  children: ReactElement<{ 'aria-label'?: string }>;
};

export const Tooltip = ({ label, children }: TooltipProps): ReactElement =>
  cloneElement(children, { 'aria-label': label });
```
