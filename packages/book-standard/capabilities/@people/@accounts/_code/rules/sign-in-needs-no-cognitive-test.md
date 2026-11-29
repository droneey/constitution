---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: sign-in}
with: []
tightens: null
---

No step of a **sign-in**, or of a proof of identity given again within a **session**, asks a cognitive test, such as remembering a **password**, transcribing a code or solving a puzzle, on a screen or anywhere else. Exempt: a step that offers another way past it, or whose response the **platform** can fill or paste.

## Why

A test of memory or reasoning shuts out people with cognitive disabilities, while the answer is often already on their device — WCAG 2.2, Accessible Authentication (Minimum).

## Examples

```pseudo title="Avoid"
SignInForm(
  TextField(label: "Email", kind: Email, purpose: Username),
  TextField(label: "Password", kind: Password, purpose: CurrentPassword),
  Captcha(kind: DistortedText)  # no other way past it
)
```

```pseudo title="Prefer"
SignInForm(
  TextField(label: "Email", kind: Email, purpose: Username),
  TextField(label: "Password", kind: Password, purpose: CurrentPassword),
  Button(label: "Sign in with a passkey", onPress: signInWithPasskey)
)
```
