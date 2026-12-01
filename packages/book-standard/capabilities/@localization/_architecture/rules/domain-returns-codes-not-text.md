---
level: should
fact-type: code-lives-in-layer
about:
  role: code
  concept: code
with: []
tightens: code-placed-by-its-reason-to-change
---

The domain and the **application layer** hand on codes and **values**, never **copy**, whether returned or passed to a **port**. The **presentation**, or an **adapter** whose **port** takes codes and **values**, turns them into **copy**. Exempt: **code** that hands on no **copy** other than an **error**'s **debug text**.

## Why

A domain that hands on copy is tied to one language and one wording, so a new locale, or a screen that words a code its own way, changes the business rules.

## Examples

```pseudo title="Avoid"
# carts/domain/cart/transitions/cart.transitions
if cart.lines.length >= maxLines then
  throw new CartFullError("Your cart holds at most 50 lines.")
```

```pseudo title="Prefer"
# carts/domain/cart/transitions/cart.transitions
if cart.lines.length >= maxLines then
  throw new CartFullError({ cartId: cart.id, maxLines })

# carts/presentation/bindings/commands/add-line
catch CartFullError as failure
  showNotice(translate(messages.cartFull, locale, { maxLines: failure.maxLines }))
```
