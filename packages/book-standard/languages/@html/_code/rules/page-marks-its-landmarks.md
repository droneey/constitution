---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: page}
with: [presentation]
tightens: null
---

Every **page** marks its landmarks by their **elements**, with one `<main>`. Its landmarks are its header, navigation, main content and footer, where it has them.

## Why

People using a screen reader or a keyboard move through a page by its landmarks, and a page without them must be read from the top — WCAG 2.2, Info and Relationships and Bypass Blocks.

It builds on `wcag-aa-conformance`.

## Examples

```html title="Avoid"
<body>
  <a href="#content">Skip to content</a>
  <div> <!-- no landmark to move by -->
    <a href="/">Shop</a>
    <ul>
      <li><a href="/orders">Orders</a></li>
      <li><a href="/invoices">Invoices</a></li>
    </ul>
  </div>
  <div id="content">
    <h1>Orders</h1>
  </div>
</body>
```

```html title="Prefer"
<body>
  <a href="#content">Skip to content</a>
  <header>
    <a href="/">Shop</a>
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
