---
level: must
fact-type: call-carries-value
about:
  role: value
  concept: string
with: []
tightens: null
---

No **string** reaches the DOM as raw markup.
Markup reaches it only through the **platform**'s element APIs, `Element.setHTML()` among them,
or as `TrustedHTML` that a sanitiser returns, never as a **string** assigned to `innerHTML`,
`outerHTML` or `srcdoc`, passed to `insertAdjacentHTML`, `setHTMLUnsafe`,
`Document.parseHTMLUnsafe`, `DOMParser.parseFromString` or `Range.createContextualFragment`,
or written by `document.write` or `document.writeln`.

## Why

A string parsed as markup runs whatever script it carries, in its user's session,
once its nodes reach the page,
and a string that is constant today is joined with outside input by a later change no review ties to
it, so the rule bars every string and not only one built from outside input.

## Examples

```ts title="Avoid"
cell.innerHTML = `<strong>${order.number}</strong>`;
```

```ts title="Prefer"
const number = document.createElement("strong");
number.textContent = order.number;
cell.replaceChildren(number);
```
