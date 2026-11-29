---
level: should
fact-type: code-lies-in-code
about: {role: part, concept: code}
with: []
tightens: null
---

No list that can grow is mapped by **code** inside a `ScrollView`.

## Why

A `ScrollView` mounts every child at once, so a mapped list in it renders every row however long it grows.

It builds on `long-lists-virtualised`.

## Examples

```tsx title="Avoid"
<ScrollView>
  {orders.map((order) => (
    <OrderRow key={order.id} order={order} />
  ))}
</ScrollView>
```

```tsx title="Prefer"
<FlatList
  data={orders}
  keyExtractor={(order) => order.id}
  renderItem={({ item }) => <OrderRow order={item} />}
/>
```
