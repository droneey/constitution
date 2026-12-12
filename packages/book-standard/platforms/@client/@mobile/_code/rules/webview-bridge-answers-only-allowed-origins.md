---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: origin
with: []
tightens: null
---

Every web view's bridge to native **code** answers only a **page**
or a frame whose **origin** is on the **app**'s allowlist.

## Why

A page that reaches the bridge reaches whatever the app can,
and a frame of another origin inside an allowed page reaches it as easily as the page.

It builds on `outside-address-followed-only-from-an-allowlist`.

## Examples

```kotlin title="Avoid"
fun attachPaymentBridge(webView: WebView, bridge: PaymentBridge) {
    webView.addJavascriptInterface(bridge, "paymentBridge")   // every frame of every origin reaches it
}
```

```kotlin title="Prefer"
private val bridgeOrigins = setOf("https://checkout.shop.example")

fun attachPaymentBridge(webView: WebView, bridge: PaymentBridge) {
    if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return

    WebViewCompat.addWebMessageListener(webView, "paymentBridge", bridgeOrigins) { _, message, _, _, _ ->
        bridge.onMessage(message.data)
    }
}
```
