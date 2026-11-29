---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: support-target}
with: []
tightens: null
---

The supported browsers are declared by a **support target**, never by a list of browser versions. The **support target** is one a public dataset keeps current, such as Baseline widely available or a Baseline year.

## Why

A list of versions is kept current by hand, and once nobody does it the build and the checks go on serving browsers people left long ago while forbidding capabilities every browser in use has.

## Examples

```json title="Avoid"
{
  "browserslist": ["chrome >= 109", "firefox >= 115", "safari >= 15.6"]
}
```

```json title="Prefer"
{
  "browserslist": ["baseline widely available"]
}
```
