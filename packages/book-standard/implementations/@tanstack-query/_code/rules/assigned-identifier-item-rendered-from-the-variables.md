---
level: must
fact-type: value-compared-by-value
about: {role: value, concept: pending-item}
with: []
tightens: pending-item-keeps-its-place
---

Every **pending item** whose **identifier** the server assigns renders from the mutation's variables until the **write** ends, never from a cache **write**.

## Why

A prediction written into the cache needs an identifier the server has not given, so the refresh after the write shows the item twice or moves it, as if it were a new one.

## Examples

```tsx title="Avoid"
onMutate: (input: AddReviewInput) => {
  queryClient.setQueryData(reviewKeys.list(input.productId), (reviews = []) => [
    ...reviews,
    { id: crypto.randomUUID(), text: input.text },
  ]);
},
```

```tsx title="Prefer"
export const ReviewList = ({ reviews }: ReviewListProps): ReactElement => {
  const addReview = useAddReview();

  return (
    <ul>
      {reviews.map((review) => (
        <ReviewItem key={review.id} text={review.text} />
      ))}
      {addReview.isPending && <ReviewItem text={addReview.variables.text} isPending />}
    </ul>
  );
};
```
