---
level: must
fact-type: book-standard/artefact-refers-to-artefact
about:
  role: referrer
  concept: book-standard/production-code
with: []
tightens: book-standard/dependency-named-only-by-its-wrapper
---

No **production code** of the docs app outside `src/libs/ui/` writes a name that Fumadocs
or Base UI defines.
Those are a class, an id, a custom property or an animation whose name holds `fd-`,
and Base UI's state attributes `data-popup-open`, `data-open` and `data-closed`.

## Why

The site's own code that styles by the library's class names or state attributes breaks, unseen,
when Fumadocs or Base UI renames them in an upgrade,
and the adapter in `src/libs/ui/` no longer shields the site from them.

## Examples

```tsx title="Avoid"
<p className='text-fd-muted-foreground data-popup-open:bg-fd-accent'>{label}</p>
```

```tsx title="Prefer"
<p className='text-text-muted data-popover-open:bg-fill-hover'>{label}</p>
```
