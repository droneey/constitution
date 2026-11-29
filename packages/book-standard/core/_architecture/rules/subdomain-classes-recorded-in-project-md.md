---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: subdomain}
with: []
tightens: null
---

The **core domain** and every **feature**'s **subdomains** and class, a **composition module**'s with a **domain model** of its own included, are named in `PROJECT.md`.

## Why

A class kept in no file is decided again by each reader, so the effort it was to steer goes where each of them guesses — the distillation of the core domain.

## Examples

```text title="Avoid"
PROJECT.md

## Features

- fares: prices each seat as demand changes
- bookings: holds and confirms seats
- notifications: emails and texts
```

```text title="Prefer"
PROJECT.md

## Subdomains

The core domain is dynamic fares.

| Feature       | Subdomain         | Class      |
|---------------|-------------------|------------|
| fares         | dynamic fares     | core       |
| bookings      | seat reservations | supporting |
| notifications | messaging         | generic    |
```
