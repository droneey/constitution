---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: active-locale}
with: []
tightens: null
---

The **active locale** is chosen from its **user**, never from their **network** **address**. It is chosen in this order: the **user**'s explicit choice, their account's **setting**, the **platform**'s preferred languages, then the **product**'s default.

## Why

A locale guessed from an address fails travellers and people abroad, who then read a language they never chose.

## Examples

```pseudo title="Avoid"
# presentation/locale/choose-locale
function chooseLocale(request, account)
  return getLocaleOfCountry(getCountryOfAddress(request.address))
```

```pseudo title="Prefer"
# presentation/locale/choose-locale
function chooseLocale(request, account)
  return request.chosenLocale
    ?? account?.locale
    ?? negotiate(request.preferredLanguages, supportedLocales)
    ?? defaultLocale
```
