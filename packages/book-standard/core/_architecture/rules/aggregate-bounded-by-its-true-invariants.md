---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: aggregate
with: []
tightens: null
---

Every **aggregate** holds its root and only what a true **invariant** binds to it at every change, never data kept together only to navigate, show or load it at once, which is what a **query** returns. An **entity** created, changed or removed apart from its root is an **aggregate** of its own.

## Why

An aggregate that holds what changes apart locks it on every change, and two people editing unrelated things collide, while one split where an invariant spans it lets its parts reach a state the two together forbid — model true invariants in consistency boundaries, and design small aggregates.

## Examples

```pseudo title="Avoid"
# catalog/domain/product/entities/product.aggregate
type Product = {
  id: ProductId,
  price: Money,
  reviews: Review[]
}
```

```pseudo title="Prefer"
# catalog/domain/product/entities/product.aggregate
type Product = {
  id: ProductId,
  price: Money
}

# catalog/domain/review/entities/review.aggregate
type Review = {
  id: ReviewId,
  productId: ProductId,
  rating: Rating
}
```
