---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: string
with: []
tightens: null
---

No **code** is run from a **string**. There is no `eval`, no `new Function`, and no `setTimeout` or `setInterval` given a **string**.

## Why

A string run as code runs whatever reaches it, so one piece of outside input inside it becomes the attacker's program, with every right the program has.

## Examples

```ts title="Avoid"
export const appliesTo = (rule: DiscountRule, cart: Cart): boolean =>
  new Function('cart', `return ${rule.expression};`)(cart);
```

```ts title="Prefer"
export const appliesTo = (rule: DiscountRule, cart: Cart): boolean => {
  switch (rule.kind) {
    case DiscountRuleKind.MinimumTotal:
      return Money.compare(Cart.computeTotal(cart), rule.minimum) >= 0;
    case DiscountRuleKind.ContainsSku:
      return Cart.contains(cart, rule.sku);
  }
};
```
