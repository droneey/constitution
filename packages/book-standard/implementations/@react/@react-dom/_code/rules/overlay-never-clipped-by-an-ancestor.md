---
level: must
fact-type: code-lies-in-code
about: {role: part, concept: code}
with: []
tightens: null
---

Every **overlay**, such as a dialog, a popover or a **toast**, renders through a portal or in the top layer, never clipped by an ancestor's overflow or stacking context.

## Why

An overlay rendered inside its parent is cut off by the parent's overflow or hidden under a sibling's stacking context, and focus management breaks around it; the top layer is the layer the platform gives a modal `<dialog>` and a `popover`.

## Examples

```tsx title="Avoid"
<div className="relative overflow-hidden rounded-lg">
  <OrderRow order={order} />
  {isConfirming && (
    <div role="dialog" className="absolute inset-0">
      <ConfirmCancel order={order} />
    </div>
  )}
</div>
```

```tsx title="Prefer"
<div className="relative overflow-hidden rounded-lg">
  <OrderRow order={order} />
  <Dialog.Root open={isConfirming} onOpenChange={setIsConfirming}>
    <Dialog.Portal>
      <Dialog.Popup>
        <ConfirmCancel order={order} />
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</div>
```
