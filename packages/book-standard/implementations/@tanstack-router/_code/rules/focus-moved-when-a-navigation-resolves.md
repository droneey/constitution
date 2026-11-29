---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: route}
with: []
tightens: null
---

The root **route** moves focus to the new **screen**'s main **heading** when a navigation resolves. It subscribes to the **router**'s `onResolved` **event**. Exempt: a navigation that only changes a parameter of the same **screen**.

## Why

The router changes the screen without touching focus, so a keyboard or screen-reader user is left on a control of the old screen; the root sees every resolved navigation, so one handler there covers them all.

It builds on `navigation-moves-focus-to-the-main-heading`.

## Examples

```tsx title="Avoid"
export const OrderScreen = ({ order }: OrderScreenProps): ReactElement => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => headingRef.current?.focus(), []);

  return <h1 ref={headingRef} tabIndex={-1}>{order.number}</h1>;
};
```

```tsx title="Prefer"
// src/root/navigation.hooks.ts
export const useFocusOnNavigation = (): void => {
  const router = useRouter();

  useEffect(
    () =>
      router.subscribe('onResolved', ({ pathChanged }) => {
        if (pathChanged) {
          document.querySelector<HTMLElement>('main h1')?.focus();
        }
      }),
    [router],
  );
};
```
