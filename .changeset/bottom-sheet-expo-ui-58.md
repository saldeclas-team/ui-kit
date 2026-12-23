---
"ui-kraken": minor
---

BottomSheet: adopt what `@expo/ui` 58 exposes, fix `present(index)`, and drop the unused gorhom peers.

- **`radius` now applies on web.** `BottomSheet` forwards `radius` (default `"lg"`) as the top corner radius of the web sheet. iOS and Android keep the OS-standard shape.
- **`bottomSheetColors.background` is honored on iOS.** `@expo/ui` 58 applies it through SwiftUI's `presentationBackground`; no change is needed on your side.
- **Fix:** `ref.present(index)` now opens the sheet at that snap point. The index used to be dropped and the sheet always opened at the first snap point.
- **Peers:** `@gorhom/bottom-sheet` and `react-native-gesture-handler` are no longer listed as optional peer dependencies. Nothing in the library has imported them since 0.9; you can uninstall them if nothing else in your app needs them.
- **Docs:** the `backdrop` and `handle` slots of `bottomSheetColors` are documented as reserved — `@expo/ui` exposes no scrim or handle color on any platform. The web sheet is described as an HTML `<dialog>` (it replaced `vaul` in `@expo/ui` 58). `Input` / `CurrencyInput` no longer point at gorhom's `BottomSheetTextInput`; a plain input works inside `BottomSheet`.
