---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: page}
with: [presentation]
tightens: null
---

Wherever a **page** repeats blocks before its content, its first focusable **element** is a **link** that skips them. Such blocks include a header and a navigation, and the **link** leads to the main content.

## Why

Without it, a keyboard user tabs through the same header and navigation on every page before reaching its content — WCAG 2.2, Bypass Blocks.

It builds on `wcag-aa-conformance`.

## Examples

```html title="Avoid"
<body>
  <header> <!-- tabbed through on every page -->
    <nav aria-label="Account">
      <ul>
        <li><a href="/orders">Orders</a></li>
        <li><a href="/invoices">Invoices</a></li>
      </ul>
    </nav>
  </header>
  <main id="content">
    <h1>Orders</h1>
  </main>
</body>
```

```html title="Prefer"
<body>
  <a href="#content">Skip to content</a>
  <header>
    <nav aria-label="Account">
      <ul>
        <li><a href="/orders">Orders</a></li>
        <li><a href="/invoices">Invoices</a></li>
      </ul>
    </nav>
  </header>
  <main id="content">
    <h1>Orders</h1>
  </main>
</body>
```
