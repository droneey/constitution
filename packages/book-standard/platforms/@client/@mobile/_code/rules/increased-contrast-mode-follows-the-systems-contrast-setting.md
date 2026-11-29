---
level: must
fact-type: code-performs-effect
about: {role: code, concept: app}
with: [presentation]
tightens: null
---

Wherever an **app**'s **theme** has an increased-contrast mode, that mode follows the system's contrast **setting** until its **user** chooses one. The **app** reads the **setting** when it starts and again when it changes.

## Why

A person with low vision asks every app for more contrast once, in the system, and an app whose increased-contrast mode ignores the request is one they cannot read.

It builds on `theme-follows-system-until-chosen`.

## Examples

```swift title="Avoid"
struct OrdersScreen: View {
    @AppStorage("increasedContrast") private var isIncreasedContrast = false   // ignores the system's setting

    var body: some View {
        OrderList().environment(\.theme, Theme(isIncreasedContrast: isIncreasedContrast))
    }
}
```

```swift title="Prefer"
struct OrdersScreen: View {
    @Environment(\.colorSchemeContrast) private var systemContrast
    @AppStorage("contrastChoice") private var contrastChoice = ContrastChoice.system

    var body: some View {
        OrderList().environment(\.theme, Theme(isIncreasedContrast: isIncreasedContrast))
    }

    private var isIncreasedContrast: Bool {
        switch contrastChoice {
        case .system: systemContrast == .increased
        case .standard: false
        case .increased: true
        }
    }
}
```
