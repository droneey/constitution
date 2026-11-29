---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: screen}
with: []
tightens: null
---

While the **user** is away from it, every part of a **screen** the **user** switches away from and back to, such as a tab panel or a step, is hidden by `<Activity mode="hidden">`, never unmounted nor hidden by a style alone. Exempt: a part of the **screen** a change of size hides.

## Why

Unmounting loses the state the user left in the part, and a part hidden by a style alone keeps its effects running.

## Examples

```tsx title="Avoid"
export const OrderTabs = ({ tab }: OrderTabsProps): ReactElement => (
  <>
    {tab === 'details' && <OrderDetails />}
    <div style={{ display: tab === 'notes' ? 'block' : 'none' }}>
      <OrderNotes />
    </div>
  </>
);
```

```tsx title="Prefer"
export const OrderTabs = ({ tab }: OrderTabsProps): ReactElement => (
  <>
    <Activity mode={tab === 'details' ? 'visible' : 'hidden'}>
      <OrderDetails />
    </Activity>
    <Activity mode={tab === 'notes' ? 'visible' : 'hidden'}>
      <OrderNotes />
    </Activity>
  </>
);
```
