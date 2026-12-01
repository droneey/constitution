---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: access-identifier
with: []
tightens: null
---

Every **access identifier** in **outside input** that is brought to its NFKC form is refused when that form holds a default-ignorable or control code point.

## Why

A default-ignorable code point, such as a zero-width joiner, survives every fold and makes a second spelling that looks the same, and a control code point, such as a line break, splits the identifier where a log or a list reads it by lines — Unicode Standard Annex #31.

## Examples

```pseudo title="Avoid"
function parseUserName(text)
  let normalised = nfkc(caseFold(nfkc(text)))

  return UserName.create(normalised)
```

```pseudo title="Prefer"
function parseUserName(text)
  let normalised = nfkc(caseFold(nfkc(text)))

  if containsCodePointIn(normalised, [DefaultIgnorable, Control]) then
    throw new InvalidUserNameError({
      problems: [{ path: "userName", problem: "invisible character" }],
    })

  return UserName.create(normalised)
```
