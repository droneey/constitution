---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: text}
with: []
tightens: null
---

No **text** or control, the content a **person** reads or operates, sits outside the screen's safe areas.

## Why

Outside them, the notch, the rounded corners and the system bars hide what is there.

## Examples

```swift title="Avoid"
struct CheckoutView: View {
    let pay: () -> Void

    var body: some View {
        VStack {
            CartSummary()
            Spacer()
            Button("Pay", action: pay)
        }
        .ignoresSafeArea()   // the home indicator covers the button
    }
}
```

```swift title="Prefer"
struct CheckoutView: View {
    let pay: () -> Void

    var body: some View {
        VStack {
            CartSummary()
            Spacer()
            Button("Pay", action: pay)
        }
        .background(Color("Surface").ignoresSafeArea())
    }
}
```
