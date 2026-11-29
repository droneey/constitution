---
level: must
fact-type: run-reports-knowledge
about: {role: run, concept: check}
with: [dockerfile]
tightens: null
---

OSV-Scanner reads each image the project builds from a Dockerfile, built to its `base` **build stage**. It reads the image's **system packages**, so the **check** reports each known **vulnerability** in them as it reports one in a **lockfile**.

## Why

A lockfile names only the program's own dependencies, while the base image brings a system, such as `openssl` and `glibc`, with vulnerabilities of its own that go unseen unless the image is read, and the allowlist does not reach the system an image runs on. It builds on `known-vulnerability-reported-by-the-check`, which lies in another slice.

## Examples

```bash title="Avoid"
osv-scanner scan source --all-vulns --recursive .
```

```bash title="Prefer"
docker build --target base --tag shop-api:base apps/api
osv-scanner scan image --all-vulns shop-api:base
osv-scanner scan source --all-vulns --recursive .
```
