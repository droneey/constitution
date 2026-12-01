---
level: should
fact-type: knowledge-recorded-in-artefact
about:
  role: knowledge
  concept: threat
with: []
tightens: null
---

Every **change** at a **trust boundary**, and every **change** that adds a way into the **program**, such as an endpoint, a **subcommand**, an upload or a consumer of messages, names its **threats** and how each is met, in its **description**.

## Why

A threat left unnamed while the design is still open is found in production, where it costs a breach instead of a sentence — threat modelling.

## Examples

```md title="Description"
## Threats

POST /invoices/upload accepts a PDF from a signed-in customer.

- An oversized file: refused past 10 MB before it is read.
- A path in the file name: the file is stored under a generated id.
- Another customer's invoice: the owner is checked on every read.
- A PDF with scripts: it is served for download only, never inline.
```
