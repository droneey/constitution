---
level: should
fact-type: code-performs-effect
about: {role: code, concept: app}
with: []
tightens: null
---

Every use of the system's back gesture or back button goes back, and no gesture of the **app**'s own competes with it.

## Why

Back is the gesture users trust most, and one that does something else loses them.

## Examples

```kotlin title="Avoid"
@Composable
fun OrdersScreen(viewModel: OrdersViewModel) {
    BackHandler { viewModel.refresh() }   // back reloads the list instead of going back

    OrderList(viewModel.orders)
}
```

```kotlin title="Prefer"
@Composable
fun OrdersScreen(viewModel: OrdersViewModel) {
    val isFilterOpen by viewModel.isFilterOpen.collectAsStateWithLifecycle()

    BackHandler(enabled = isFilterOpen) { viewModel.closeFilter() }

    OrderList(viewModel.orders)
}
```
