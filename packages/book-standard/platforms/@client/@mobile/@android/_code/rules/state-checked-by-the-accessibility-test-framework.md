---
level: must
fact-type: case-exercises-value
about:
  role: value
  concept: interface-state
with:
- presentation
tightens: rendered-state-scanned-for-accessibility-once
---

Every **interface state** of an Android **app**'s **screens** is checked by Google's Accessibility Test Framework in a UI test. A view is checked through Espresso's `AccessibilityChecks`, run from the root view, and Jetpack Compose through the test rule's `enableAccessibilityChecks()`.

## Why

A state no check reaches ships the label, contrast and touch-target issues a tool would have caught, and Espresso checks by default only the view an action touches and its descendants, so a check not run from the root view passes over the rest of the screen.

## Examples

```kotlin title="Avoid"
@RunWith(AndroidJUnit4::class)
class CheckoutScreenTest {
    companion object {
        @BeforeClass
        @JvmStatic
        fun enableAccessibilityChecks() {
            AccessibilityChecks.enable()   // checks only the view each action touches
        }
    }
}
```

```kotlin title="Prefer"
@RunWith(AndroidJUnit4::class)
class CheckoutScreenTest {
    companion object {
        @BeforeClass
        @JvmStatic
        fun enableAccessibilityChecks() {
            AccessibilityChecks.enable().setRunChecksFromRootView(true)
        }
    }
}
```
