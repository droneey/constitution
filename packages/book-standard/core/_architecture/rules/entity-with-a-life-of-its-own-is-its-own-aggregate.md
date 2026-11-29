---
level: must
fact-type: value-has-type
about: {role: value, concept: entity}
with: []
tightens: null
---

Every **entity** created, changed or removed apart from its parent is an **aggregate** of its own.

## Why

An aggregate that holds an entity with a life of its own locks it on every change of the rest, and two people editing unrelated things collide — design small aggregates.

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
