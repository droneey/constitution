---
level: must
fact-type: artefact-reaches-artefact
about: {role: reacher, concept: code}
with: []
tightens: deprecated-form-never-used
---

All **code** writes every **React context**, ref, ref cleanup and **prop** default in React's current form: `use(Context)`, `<Context value>`, `ref` as a **prop**, a ref callback that returns its cleanup and a default in the **parameter**, never the legacy form of each, such as `defaultProps`.

## Why

A legacy form is one React deprecates or announces for deprecation, so a later release breaks the code still on it, and two forms of one thing double what a reader must know; `use(Context)` also reads in a condition.

## Examples

```tsx title="Avoid"
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>((props, ref) => {
  const theme = useContext(ThemeContext);

  return <input ref={ref} className={theme.field} {...props} />;
});
```

```tsx title="Prefer"
export const TextField = ({ ref, ...props }: TextFieldProps): ReactElement => {
  const theme = use(ThemeContext);

  return <input ref={ref} className={theme.field} {...props} />;
};
```
