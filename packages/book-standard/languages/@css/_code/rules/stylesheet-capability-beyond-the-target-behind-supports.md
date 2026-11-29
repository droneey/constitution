---
level: must
fact-type: code-calls-code
about: {role: callee, concept: web-platform-capability}
with: [browser]
tightens: capability-beyond-the-target-detected-first
---

Every **capability of the web platform** that a **stylesheet** uses beyond the **support target** is used only inside an `@supports` query that tests for it. Exempt: a **capability of the web platform** no such query can test, such as a new at-rule, which instead follows its fallback, kept by a browser that lacks that **capability of the web platform** when it drops the at-rule.

## Why

A capability a supported browser lacks breaks silently there, often by dropping the whole rule that uses it, for users nobody on the team sees.

## Examples

```css title="Avoid"
@layer components {
  .order-note-field {
    field-sizing: content;
    min-block-size: 3lh;
  }
}
```

```css title="Prefer"
@layer components {
  .order-note-field {
    min-block-size: 6rem;
    resize: vertical;

    @supports (field-sizing: content) {
      field-sizing: content;
      min-block-size: 3lh;
      resize: none;
    }
  }
}
```
