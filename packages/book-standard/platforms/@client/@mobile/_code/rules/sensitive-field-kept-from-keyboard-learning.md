---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every field that takes a **secret**
or a **value** its **user** would not see offered to whoever types next,
such as a card number or a diagnosis, is kept from the keyboard's learning:
while it hides what is typed it is declared to the system as a **password** field,
and while it shows what is typed it turns off the keyboard's suggestions and learning.

## Why

A keyboard learns what is typed and offers it again to whoever types next,
and a third-party keyboard may send it away.

## Examples

```xml title="Avoid"
<!-- app/src/main/res/layout/visit_notes.xml -->
<EditText
    android:id="@+id/diagnosis"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:hint="@string/diagnosis"
    android:inputType="textMultiLine" /> <!-- the keyboard learns the diagnosis -->
```

```xml title="Prefer"
<!-- app/src/main/res/layout/visit_notes.xml -->
<EditText
    android:id="@+id/diagnosis"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:hint="@string/diagnosis"
    android:imeOptions="flagNoPersonalizedLearning"
    android:inputType="textMultiLine|textNoSuggestions" />
```
