---
"ui-kraken": patch
---

Align the library with Expo SDK 58 (React Native 0.88, React 19.3, Reanimated 4.7, Gesture Handler 3) and stop bundling optional native peers into `dist`.

- **Build fix:** `expo-web-browser` was being bundled into `dist` together with `expo-modules-core`. It is now external, like `@expo/ui` and `expo-image-picker`, and is declared as an optional peer dependency. `ExternalLink` still falls back to `Linking.openURL` when it is not installed.
- **Types:** `Input`, `CurrencyInput` and `Spinner` derive their ref types with `ComponentRef<typeof …>`, which React Native 0.88's strict TypeScript API requires. The `InputComponent` prop of `Input` and `CurrencyInput` is typed the same way. No runtime change.
- **Tested against:** Expo SDK 58.1, React Native 0.88.2, React 19.3.0, `react-native-reanimated` 4.7.1, `@expo/ui` 58.1, Tamagui 2.7.7. Peer dependency ranges are unchanged.
