---
level: must
fact-type: run-reports-knowledge
about:
  role: run
  concept: check
with: []
tightens: null
---

OSV-Scanner reads the system packages of every image the project builds
or its Compose **files** run.
It reads an image the project builds from a Dockerfile as built to its `base` build stage,
and an image a Compose **file** runs that the project does not build as it is published.
The **check** reports each known **vulnerability** in them as it reports one in a **lockfile**.
That build stage holds the base image and its system packages,
and the build stage the image ships builds on it.

## Why

A lockfile names only the program's own dependencies, while an image brings a system of its own,
such as `openssl` and `glibc` in a base image or the whole of a database or a broker pulled
as it is published, with vulnerabilities that go unseen unless the image itself is read,
and the allowlist does not reach the system an image runs on.
It builds on `dependency-free-of-known-vulnerabilities`, which lies in another slice.

## Examples

```bash title="Avoid"
osv-scanner scan source --all-vulns --recursive .
```

```bash title="Prefer"
docker build --target base --tag shop-api:base apps/api
osv-scanner scan image --all-vulns shop-api:base
osv-scanner scan image --all-vulns postgres:17.6-alpine
osv-scanner scan source --all-vulns --recursive .
```
