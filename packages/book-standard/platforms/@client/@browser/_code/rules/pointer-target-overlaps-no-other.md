---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: pointer-target}
with: [presentation]
tightens: target-meets-the-minimum-size
---

No **pointer target**'s hit area covers a visible part of another target. Exempt: a target drawn wholly inside another, which a press on it activates alone, such as a **button** on a card the whole of which is a **link**.

## Why

Where two targets overlap, a press may land on the one its user did not mean — WCAG 2.2, Target Size (Minimum).

## Examples

```css title="Avoid"
@layer components {
  @scope (.quantity-stepper) {
    :scope {
      display: flex;
      gap: 4px;
    }

    button {
      position: relative;
    }

    button::before {
      content: "";
      position: absolute;
      inset: -12px; /* covers the neighbouring button */
    }
  }
}
```

```css title="Prefer"
@layer components {
  @scope (.quantity-stepper) {
    :scope {
      display: flex;
      gap: 24px;
    }

    button {
      position: relative;
    }

    button::before {
      content: "";
      position: absolute;
      inset: -12px;
    }
  }
}
```
