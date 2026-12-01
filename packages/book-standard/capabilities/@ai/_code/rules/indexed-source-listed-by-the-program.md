---
level: must
fact-type: artefact-copies-artefact
about:
  role: copy
  concept: indexed-chunk
with: []
tightens: null
---

Every **indexed chunk** comes from a **source** the **program** lists.

## Why

A source nobody listed is a way to poison what the language model reads.

## Examples

```pseudo title="Avoid"
function crawl(url, index)
  let page = fetchPage(url)

  call indexPage(page, index)
  for link in page.links
    call crawl(link, index)
```

```pseudo title="Prefer"
let indexedSources = [
  "https://help.example.com/articles/",
  "https://help.example.com/policies/",
]

function crawl(url, index)
  if not indexedSources.any(source => url.startsWith(source)) then
    return

  let page = fetchPage(url)

  call indexPage(page, index)
  for link in page.links
    call crawl(link, index)
```
