---
level: should
fact-type: value-held-in-runtime-entity
about: {role: value, concept: third-party-content}
with: [people]
tightens: null
---

All **third-party content** waiting for **processing consent** loads on the **person**'s click.

## Why

Without a way to load it in place the person meets a gap where the content matters to them, and must decide elsewhere.

## Examples

```pseudo title="Avoid"
component StoreMap({ store })
  if not consent.allows(MapsProvider) then
    return Text("Accept cookies to see the map.")

  return EmbeddedMap(location: store.location)
```

```pseudo title="Prefer"
component StoreMap({ store })
  let [isLoaded, setIsLoaded] = state(consent.allows(MapsProvider))

  if not isLoaded then
    return BlockedContent(
      description: "Loading the map sends your IP address to MapsProvider.",
      action: Button(label: "Load map", onPress: function() setIsLoaded(true))
    )

  return EmbeddedMap(location: store.location)
```
