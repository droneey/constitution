---
level: must
fact-type: code-extends-code
about: {role: extending, concept: component}
with: []
tightens: behaviour-composed-not-inherited
---

Every **component** is a **function**, composed, never inherited. Exempt: an **error boundary**, which React still requires to be a **class**.

## Why

A class component cannot call a hook, and inheritance between components couples each to its parent's internals — composition over inheritance.

## Examples

```tsx title="Avoid"
export class OrderSummary extends Component<OrderSummaryProps> {
  render(): ReactElement {
    return <p>{formatMoney(this.props.order.total)}</p>;
  }
}
```

```tsx title="Prefer"
export const OrderSummary = ({ order }: OrderSummaryProps): ReactElement => (
  <p>{formatMoney(order.total)}</p>
);
```
