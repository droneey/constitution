---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: address
with: []
tightens: outside-address-reached-only-from-an-allowlist
---

Every **address** in a **model output** is made live, loaded or fetched only from the **program**'s allowlist of hosts. A public host is no exception, and every other **address** is shown as **text** or dropped.

## Why

Text the language model read can tell it to write an image whose address, on a public host its writer runs, carries the person's data, and the renderer sends that data when it loads the image.

## Examples

```pseudo title="Avoid"
function renderAnswer(markdown)
  return convertMarkdownToHtml(markdown)
# loads every image the answer names
```

```pseudo title="Prefer"
let answerHosts = ["help.example.com", "cdn.example.com"]

function renderAnswer(markdown)
  return convertMarkdownToHtml(markdown, {
    link: url => if answerHosts.contains(url.host) then link(url) else text(url),
    image: url => if answerHosts.contains(url.host) then image(url) else text(url),
  })
```
