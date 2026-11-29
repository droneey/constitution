---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: screen}
with: [presentation]
tightens: layout-mirrors-right-to-left
---

Wherever the **app** offers a **natural language** written right to left, every **screen** places what it holds by its leading and trailing sides. None of it is placed by left and right. Exempt: numbers, media **controls** and logos, which keep their direction.

## Why

What a screen places by left and right stays where it is when the system mirrors the app, so in a right-to-left locale it sits on the wrong side, against the reading direction.

## Examples

```xml title="Avoid"
<!-- app/src/main/res/layout/order_row.xml -->
<TextView
    android:id="@+id/order_total"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:layout_alignParentRight="true"
    android:layout_marginLeft="16dp" /> <!-- stays on the right in Arabic -->
```

```xml title="Prefer"
<!-- app/src/main/res/layout/order_row.xml -->
<TextView
    android:id="@+id/order_total"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:layout_alignParentEnd="true"
    android:layout_marginStart="16dp" />
```
