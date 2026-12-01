---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: origin
with: []
tightens: null
---

Every web view the **app** embeds loads a **page** or a frame only from an **origin** on the **app**'s allowlist.

## Why

A page loaded from elsewhere runs its script inside the app, and its user takes what it shows and asks for as the app's own.

It builds on `outside-address-followed-only-from-an-allowlist`.

## Examples

```swift title="Avoid"
func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
    .allow   // any page or frame runs its script inside the app
}
```

```swift title="Prefer"
private let allowedHosts: Set<String> = ["help.shop.example", "checkout.shop.example"]

func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
    guard
        let url = navigationAction.request.url,
        url.scheme == "https",
        let host = url.host(),
        allowedHosts.contains(host)
    else {
        return .cancel
    }

    return .allow
}
```
