---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: download
with: []
tightens: null
---

Every **download** is checked against its **digest** before it is used, never trusted on its version alone. A **download** of **code** its maker changes by design, such as a tag manager's or a payment provider's script, is loaded by the **program** only from the one **origin** it allows that **code**, through one loader. Exempt: from the first sentence, a **download** of **code** its maker changes by design.

## Why

A download no digest checks runs whatever its address serves, the version it names included, once that address or its server is taken.

## Examples

```pseudo title="Avoid"
let scanner = call download(SCANNER_URL_V2_4_1)
run(scanner)
```

```pseudo title="Prefer"
let scanner = call download(SCANNER_URL_V2_4_1)

if sha256(scanner) is not SCANNER_SHA256_V2_4_1 then
  throw new DigestMismatchError({ download: "scanner 2.4.1" })

run(scanner)
```
