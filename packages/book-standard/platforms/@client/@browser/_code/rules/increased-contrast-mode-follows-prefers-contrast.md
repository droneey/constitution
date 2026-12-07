---
level: should
fact-type: code-performs-effect
about:
  role: code
  concept: page
with:
- presentation
tightens: null
---

Wherever the **theme** has an increased-contrast mode, every **page** shows it while `prefers-contrast: more` matches, until its **user** chooses a **theme mode** in the **program**. It follows each change of the query.

## Why

A person with low vision asks every site for more contrast once, in their settings, and a page that ignores the request makes them find the program's own setting first, on a screen they can barely read.

## Examples

```css title="Avoid"
@layer theme {
  :root[data-contrast="more"] {
    --text: #000;
    --border: #000;
  } /* only once chosen in the program */
}
```

```css title="Prefer"
@layer theme {
  :root[data-contrast="more"] {
    --text: #000;
    --border: #000;
  }

  @media (prefers-contrast: more) {
    :root:not([data-contrast]) {
      --text: #000;
      --border: #000;
    }
  }
}
```
