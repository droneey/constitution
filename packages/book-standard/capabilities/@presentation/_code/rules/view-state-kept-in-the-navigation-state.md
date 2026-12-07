---
level: should
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: state
with: []
tightens: null
---

All view **state** that a **link** or a restart brings back lives in the **platform**'s navigation **state**. Such **state** includes a filter, a sort, a page and the open tab.

## Why

State a link must carry is lost on reload or shared by accident anywhere else — a single source of truth.

## Examples

```pseudo title="Avoid"
component OrdersScreen()
  let [sort, setSort] = state(ByDate)

  return OrderTable(sort: sort, onSortChange: setSort)
```

```pseudo title="Prefer"
component OrdersScreen({ navigation })
  let query = parseOrdersAddress(navigation.query)

  return OrderTable(
    sort: query.sort,
    onSortChange: function(sort) navigation.setQuery({ ...navigation.query, sort })
  )
```
