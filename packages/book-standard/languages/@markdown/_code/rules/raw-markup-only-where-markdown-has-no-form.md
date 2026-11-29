---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: document}
with: []
tightens: null
---

Every **document** holds raw markup, a tag or a **comment**, only for what Markdown has no syntax for. Such markup includes `<details>`, `<kbd>` and a **comment** a **tool** reads, such as a marker around a generated **section**. Exempt: a **document** that is an **agent**'s **instruction file**.

## Why

Raw markup is noise in the plain text people and agents read, a renderer that strips a tag loses the content inside, and a note left in a comment is hidden from the rendered page while the plain text still shows it. An agent's instruction file is read by its agent, which reads tags of its own, such as `<example>`.

## Examples

```md title="Avoid"
## <a id="refunds"></a>Refunds

Refunds reach the card in <b>5 to 10 days</b>.<br>
<!-- check this with finance -->
```

```md title="Prefer"
## Refunds

Refunds reach the card in **5 to 10 days**.

<details>
<summary>Refunds to a closed card</summary>

The bank returns them to the account the card belonged to.

</details>
```

## Code blocks
