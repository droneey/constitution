---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reached
  concept: screen
with:
- presentation
tightens: null
---

Every navigation the **program** makes without loading a new **document** moves focus to the new **screen**'s main **heading** or, where it only changes a parameter of the same **screen**, keeps focus where it is instead. One handler, where the **program** learns that a navigation resolved, moves it for every **screen**, never each **screen** on its own.

## Why

The parent orders focus within a screen, and this rule starts that order where the new screen's content starts: the browser moves focus nowhere when the program changes the screen itself, so focus is left on a control that is gone or falls back to the page's top, and a keyboard or screen-reader user must find where the new screen starts by hand — WCAG 2.2, Focus Order.

## Examples

```tsx title="Avoid"
// src/presentation/screens/order-screen/order-screen.tsx
export const OrderScreen = ({ order }: OrderScreenProps): ReactElement => (
  <main>
    <h1>Order {order.number}</h1> {/* focus stays on the link that is gone */}
    <OrderDetails order={order} />
  </main>
);
```

```tsx title="Prefer"
// src/presentation/root/focus-on-navigation.tsx
export const FocusOnNavigation = (): null => {
  const router = useRouter();

  useEffect(
    () =>
      router.subscribe("onResolved", ({ pathChanged }) => {
        const heading = document.querySelector<HTMLElement>("main h1");

        if (pathChanged && heading) {
          heading.tabIndex = -1;
          heading.focus();
        }
      }),
    [router],
  );

  return null;
};
```
