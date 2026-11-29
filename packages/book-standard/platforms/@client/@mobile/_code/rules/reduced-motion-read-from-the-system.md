---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: motion}
with: [presentation]
tightens: reduced-motion-honoured
---

Every **app** reads the request for reduced **motion** from the system's **setting**, when it starts and again when the **setting** changes.

## Why

The user makes the request once, in the system, for every app, so an app that reads it elsewhere, or only at its start, moves when it was asked not to.

## Examples

```swift title="Avoid"
struct CartBadge: View {
    @AppStorage("reduceMotion") private var reducesMotion = false   // the app's own switch, not the system's
    let count: Int

    var body: some View {
        Text(count, format: .number)
            .contentTransition(.numericText())
            .animation(reducesMotion ? nil : .snappy, value: count)
    }
}
```

```swift title="Prefer"
struct CartBadge: View {
    @Environment(\.accessibilityReduceMotion) private var reducesMotion
    let count: Int

    var body: some View {
        Text(count, format: .number)
            .contentTransition(.numericText())
            .animation(reducesMotion ? nil : .snappy, value: count)
    }
}
```
