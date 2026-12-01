---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: component-primitive
with: []
tightens: null
---

Every **component primitive** built from **shadcn source** has one polymorphism, Base UI's `render` **prop**. A polymorphic **render** goes through it, and no primitive adds an `as` or `asChild` of its own.

## Why

A second mechanism gives each component its own way to swap its element, which callers learn one by one and which joins the primitive's behaviour to the element differently each time.

## Examples

```tsx title="Avoid"
type ButtonProps = ButtonPrimitive.Props & { asChild?: boolean };

export const Button = ({ asChild, className, ...props }: ButtonProps): ReactElement =>
  asChild ? <Slot className={cn(buttonVariants(), className)} {...props} /> : (
    <ButtonPrimitive className={cn(buttonVariants(), className)} {...props} />
  );
```

```tsx title="Prefer"
export const Button = ({ className, ...props }: ButtonPrimitive.Props): ReactElement => (
  <ButtonPrimitive data-slot="button" className={cn(buttonVariants(), className)} {...props} />
);

// src/presentation/screens/cart-screen/cart-screen.tsx
<Button nativeButton={false} render={<a href={cartUrl} />}>{t`View cart`}</Button>
```
