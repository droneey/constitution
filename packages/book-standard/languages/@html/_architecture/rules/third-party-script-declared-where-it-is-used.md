---
level: must
fact-type: code-declares-declaration
about:
  role: code
  concept: code
with:
- presentation
tightens: null
---

Every script of another party is declared by the **code** that uses it, never in a shared document every **screen** loads. That **code** is a **screen**, a **component**, or the **adapter** of a service behind a **port**.

## Why

A script declared in a shared document runs on every screen, those that never use it included, so its party reads what each of them shows and learns of each visit, and it stays after the code that needed it is gone.

## Examples

```html title="Avoid"
<!-- index.html -->
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script async src="https://widget.support-chat.example/loader.js"></script> <!-- on every screen -->
</head>
```

```tsx title="Prefer"
// src/presentation/screens/help-screen/help-screen.tsx
export const HelpScreen = (): ReactElement => (
  <>
    <script async src="https://widget.support-chat.example/loader.js" />
    <HelpArticles />
  </>
);
```
