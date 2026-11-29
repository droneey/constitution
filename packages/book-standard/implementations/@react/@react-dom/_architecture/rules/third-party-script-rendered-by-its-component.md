---
level: must
fact-type: code-declares-declaration
about: {role: code, concept: component}
with: []
tightens: third-party-script-declared-where-it-is-used
---

Every third-party script a **component** uses is rendered by that **component** as `<script async src>`.

## Why

React moves a `<script>` it renders with `src` and `async` into the head and loads it once, however many of its components mount; a script a component adds by `document.createElement`, or renders without `async`, gets none of that and is added again with each component that mounts it.

## Examples

```html title="Avoid"
<!-- index.html -->
<head>
  <script async src="https://js.stripe.com/v3/"></script>
</head>
```

```tsx title="Prefer"
export const CardPayment = ({ clientSecret }: CardPaymentProps): ReactElement => (
  <>
    <script async src="https://js.stripe.com/v3/" />
    <CardForm clientSecret={clientSecret} />
  </>
);
```
