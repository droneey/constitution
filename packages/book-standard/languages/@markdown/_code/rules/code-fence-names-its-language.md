---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referent, concept: language}
with: []
tightens: null
---

Every code block is fenced and names its **language** in its info string, such as `ts`, `sh` or `text` for plain **output**.

## Why

A block without its language is neither highlighted nor checked as one, and a reader or an agent guesses what it holds; an indented block can name none.

## Examples

````md title="Avoid"
Run the migrations:

```
bun run db:migrate
```
````

````md title="Prefer"
Run the migrations:

```sh
bun run db:migrate
```
````
