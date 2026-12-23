# Expo SDK 58 migration + BottomSheet backend review — plan

Status: **approved by the maintainer on 2026-12-22**. Phase 1 executed the
same day and Phases 2 and 3 followed (see the "outcome" notes in section
5). Device verification and the release are the remaining steps.

Scope: move the whole monorepo from Expo SDK 57 to Expo SDK 58, adopt the
dependency versions that ship with it (Reanimated 4.7, Gesture Handler 3,
React Native 0.88, React 19.3), and settle the BottomSheet backend question:
**stay on `@expo/ui/community/bottom-sheet`**, adopt its SDK 58 improvements,
and remove the `@gorhom/bottom-sheet` leftovers.
[`@swmansion/react-native-bottom-sheet`](https://docs.swmansion.com/react-native-bottom-sheet/)
was evaluated and deferred (section 4).

---

## 1. Diagnosis

### 1.1 Where the repo is today

| Area                  | Current                                                     |
| --------------------- | ----------------------------------------------------------- |
| Expo SDK              | 57 (`expo ~57.0.8`, released 2026-06-30)                    |
| React Native / React  | 0.86.0 / 19.2.3                                             |
| Reanimated / Worklets | 4.5.1 (example), `^4.5.3` (library dev) / 0.10.0            |
| Gesture Handler       | `~2.32.0` (v2 line)                                         |
| `@expo/ui`            | `~57.0.7`                                                   |
| Tamagui               | `^2.5.1` (config `@tamagui/config/v4`)                      |
| Storybook             | 10.5.x (web + on-device)                                    |
| TypeScript            | `~6.0.3`                                                    |
| Node / pnpm           | 22 (`.nvmrc`) / 11.17.0                                     |
| `minimumReleaseAge`   | 1440 min (24 h) — roadmap says 7 d after next SDK migration |
| Library version       | `ui-kraken@0.10.0`, 33 component folders                    |

### 1.2 Bottom sheet — what is really in use

The library does **not** use `@gorhom/bottom-sheet` at runtime. It was
replaced in v0.9.x by `@expo/ui/community/bottom-sheet`. What is left:

| Location                                                                           | Finding                                                                                                                                                               |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `components/bottom-sheet/expo-ui-bottom-sheet-probe.ts`                            | Runtime `require("@expo/ui/community/bottom-sheet")` — the actual backend.                                                                                            |
| `components/bottom-sheet/bottom-sheet-body.{ios,android,web}.tsx`                  | Three platform bodies, all calling the `@expo/ui` sheet.                                                                                                              |
| `components/select-bottom-sheet/`, `components/image-picker-sheet/`                | Compose our own `<BottomSheet>`; no direct bridge call.                                                                                                               |
| `packages/ui-kraken/package.json`                                                  | `@gorhom/bottom-sheet` still declared as an optional peer — **stale**, nothing imports it. `react-native-gesture-handler` optional peer is stale for the same reason. |
| `apps/example/app/_layout.tsx`                                                     | Remove `BottomSheetModalProvider` (on-device Storybook mounts its own). `GestureHandlerRootView` stays                                                                |
| `apps/example/package.json`                                                        | `@gorhom/bottom-sheet ^5.2.14` dependency. Needed only because `@storybook/react-native` lists it as a peer for its on-device UI.                                     |
| JSDoc / READMEs (`input`, `currency-input`, `select-bottom-sheet`, `bottom-sheet`) | Mention gorhom's `BottomSheetTextInput` and "drop-in" ref shape.                                                                                                      |
| `packages/ui-kraken/coverage/`                                                     | Stale report still lists a deleted `gorhom-probe.ts` (untracked output, ignore).                                                                                      |

Known limits of the current `@expo/ui` backend, recorded in our own types:
Android collapses more than two snap points into partial + expanded, the
corner radius only applies on web, and iOS ties swipe-to-close and
backdrop-tap to one flag.

`@gorhom/bottom-sheet` itself has had no release since 5.2.14 (2026-05-09).

### 1.3 The evaluated alternative

`@swmansion/react-native-bottom-sheet` — 1.0.0 on 2026-11-13, latest 1.1.1
on 2026-11-29 (`next`: 1.2.0-next.1).

- Requirements: React Native >= 0.82, React >= 19.1.1, **New Architecture
  only**. Ships native code, so **no Expo Go** — development build required.
- No Reanimated or Gesture Handler dependency. `react-dom` and
  `react-native-web` are optional peers (web is first-class).
- Exports `BottomSheet` (inline), `ModalBottomSheet`, `BottomSheetProvider`.
- Fully **controlled**: `detents`, `index`, `onIndexChange`, `onSettle`.
  There is no imperative ref.
- Detents: number, `"NN%"`, `"content"`, or
  `{ value, insets, programmatic, scrimOpacity }`. Any number of detents on
  every platform.
- `surface` / `surfaceStyle` for background and radius, `scrimColor` for the
  backdrop, `scrollCoordination` for lists (plain RN `ScrollView` /
  `FlatList`, no wrapper components), `settleDuration`, `onPositionChange`.
- Not provided: drag handle, keyboard avoidance, jest mock. We own those.
- `ModalBottomSheet` portals through `BottomSheetProvider` and loses React
  context that sits between the provider and the sheet; `windowOverlay`
  keeps the sheet in the React tree and renders above native modal screens.

### 1.4 What is available upstream (npm, 2026-12-22)

| Package                                 | Latest                       | First published      | Notes                                                       |
| --------------------------------------- | ---------------------------- | -------------------- | ----------------------------------------------------------- |
| `expo`                                  | 58.1.5 (`next`: 59.0.7 beta) | 58.0.0 on 2026-09-29 | SDK 59 beta opened 2026-12-16, stable planned early January |
| `react-native`                          | 0.89.1                       | 0.88.0 on 2026-10-15 | SDK 58 pins 0.88.2                                          |
| `react`                                 | 19.3.1                       | 19.3.0 on 2026-09-09 | SDK 58 pins 19.3.0                                          |
| `react-native-reanimated`               | 4.8.1                        | 4.7.0 on 2026-09-18  | SDK 58 pins 4.7.1; 4.8 pairs with Worklets 0.14 (SDK 59)    |
| `react-native-worklets`                 | 0.14.3                       | 0.13.0 on 2026-09-18 | SDK 58 pins 0.13.3                                          |
| `react-native-gesture-handler`          | 3.5.1                        | 3.0.0 on 2026-05-28  | SDK 58 pins `~3.3.0`                                        |
| `@expo/ui`                              | 58.2.1                       | 58.2.0 on 2026-12-16 | under 7 days old today                                      |
| `tamagui`                               | 3.3.3                        | 3.0.0 on 2026-10-10  | v2 line ended at 2.7.7 (2026-08-15)                         |
| `storybook` / `@storybook/react-native` | 11.1.0 / 11.0.1              | 11.0.0 on 2026-12-01 | v10 line at 10.6.11                                         |
| `typescript`                            | 7.1.2                        | 7.0.2 on 2026-07-08  |                                                             |
| `react-native-web`                      | 0.22.0                       | 2026-12-14           | ESM-only; SDK 58 pins `~0.21.4`                             |

### 1.5 Open pull requests

13 open, all from Dependabot (2026-08-01 to 2026-10-01), all red. Root cause
for the npm ones: Dependabot edits `package.json` but does not regenerate
`pnpm-lock.yaml`, so `pnpm install --frozen-lockfile` fails with
`ERR_PNPM_OUTDATED_LOCKFILE` in about 15 seconds. None of them ever ran lint,
tests, or Chromatic.

| PR                      | Bump                                          | Disposition                                                              |
| ----------------------- | --------------------------------------------- | ------------------------------------------------------------------------ |
| #83                     | expo 57.0.8 → 57.0.18                         | Superseded by Phase 1 — close                                            |
| #88                     | `@expo/ui` 57 → 58.0.8                        | Superseded by Phase 1 — close                                            |
| #77                     | worklets 0.10 → 0.11.3                        | Superseded by Phase 1 — close                                            |
| #78, #81, #84, #85, #86 | tamagui / core / config 2.5.1 → 2.6.0 / 2.7.7 | Folded into Phase 1 (2.7.7) — close                                      |
| #73, #80                | Storybook group 10.5.x                        | Folded into Phase 1 (10.6.x) — close                                     |
| #79                     | `@types/node` 22 → 26                         | Reject — runtime is Node 22; add a Dependabot ignore for the major       |
| #89                     | jest + `@types/jest` major                    | Defer — must follow what `jest-expo` 58 supports                         |
| #82                     | `changesets/action` 1 → 2                     | Review alone — touches the OIDC publish path; failure cause not yet read |

The lockfile problem must be fixed (or Dependabot limited to GitHub Actions
and security updates) or the same pile will rebuild every month.

---

## 2. Decisions

### 2.1 Target: Expo SDK 58

**SDK 58**, not 59. SDK 58 has been stable for about 12 weeks. SDK 59 is a
three-week-old beta on React Native 0.89 (itself 13 days old), which
conflicts with the maturity rule in 2.2.

This still delivers what was asked for: **Gesture Handler 3** (`~3.3.0`) and
**Reanimated 4.7** are the versions SDK 58 ships. Reanimated 4.8 /
Gesture Handler 3.5 are the SDK 59 pair and arrive with that migration.

### 2.2 Maturity rule

- A package version must be at least **7 days** old to enter the lockfile
  (`minimumReleaseAge: 10080`), as the roadmap comment in
  `pnpm-workspace.yaml` already schedules for "the next Expo SDK migration".
- New **major** lines wait about 8 weeks after their `.0` before adoption.

Consequences today:

- `@expo/ui ~58.2.1` (SDK 58's current pin) is under 7 days old. Phase 1
  starts on or after **2026-12-29**, or pins `@expo/ui` 58.0.30 until then.
- `expo` resolves to 58.1.3 (2026-12-12) rather than 58.1.5 (published today).
- `@swmansion/react-native-bottom-sheet` 1.1.1 passes the 7-day gate (23
  days) but its 1.0 is under 6 weeks old — one of the reasons it is deferred.

### 2.3 Version targets (SDK 58 line)

| Package                                       | From                         | To                                    |
| --------------------------------------------- | ---------------------------- | ------------------------------------- |
| `expo`                                        | `~57.0.8`                    | `~58.1.x`                             |
| `react-native`                                | 0.86.0                       | 0.88.2                                |
| `react`, `react-dom`, `react-test-renderer`   | 19.2.3                       | 19.3.0                                |
| `react-native-reanimated`                     | 4.5.1 / `^4.5.3`             | 4.7.1                                 |
| `react-native-worklets`                       | 0.10.0                       | 0.13.3                                |
| `react-native-gesture-handler`                | `~2.32.0`                    | `~3.3.0`                              |
| `react-native-screens`                        | `~4.26.0`                    | `~4.31.0`                             |
| `react-native-safe-area-context`              | 5.8.0                        | `~5.11.1`                             |
| `react-native-web`                            | `~0.21.0`                    | `~0.21.4`                             |
| `@expo/ui`                                    | `~57.0.7`                    | `~58.2.1`                             |
| `expo-router`                                 | `~57.0.8`                    | `~58.1.2`                             |
| `expo-image-picker`                           | `^57.0.6`                    | `~58.0.10`                            |
| other `expo-*` in `apps/example`              | 57.x                         | whatever `expo install --fix` selects |
| `jest-expo`                                   | `~57.0.0`                    | `~58.0.18`                            |
| `tamagui`, `@tamagui/core`, `@tamagui/config` | `^2.5.1`                     | `^2.7.7`                              |
| `storybook`, `@storybook/*`                   | 10.5.x                       | 10.6.x                                |
| `@gorhom/bottom-sheet`                        | optional peer of the library | removed from the library (Phase 2)    |

### 2.4 Explicitly out of scope (each is its own later initiative)

| Item                                                            | Why not now                                                                                                                                                         |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Expo SDK 59 / RN 0.89 / Reanimated 4.8 / RNGH 3.5 / RN Web 0.22 | Beta; revisit about 8 weeks after stable (March 2027)                                                                                                               |
| Tamagui 3                                                       | Breaking config change (`@tamagui/config/v4` is removed; `tokens.ts` imports it), token and variant semantics changed. Needs its own plan and a full Chromatic pass |
| Storybook 11                                                    | Three weeks old; on-device addons are restructured                                                                                                                  |
| TypeScript 7                                                    | Major; Dependabot already ignores TS majors                                                                                                                         |
| ESLint 10, Jest 30, Vite 9, Chromatic 19                        | Tooling majors, no user-facing value in this initiative                                                                                                             |

---

## 3. Impact of SDK 58 on this repo

Checked against the SDK 58 changelog; items marked _verify_ need a device run.

| Change in SDK 58                                                                                                                                    | Impact here                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `InteractionManager`, `Touchable` root export, `ImageBackground`, `Modal` `animated`, deep `react-native/Libraries/*` imports removed or deprecated | No usage found in `packages/ui-kraken/src` or `apps/example`                                                                                      |
| `@expo/ui` `Host` top-aligns content on iOS; stacks forward unset `spacing` as `nil`; Android `RNHostView` drops `style` for `modifiers`            | _Verify_ SelectNative, SegmentedControl, DatePicker, DateRangePicker on both platforms                                                            |
| `@expo/ui` BottomSheet on web replaces `vaul` with HTML `<dialog>`                                                                                  | _Verify_ the web sheet (radius, backdrop, handle slots) and update the docs that name `vaul` — Phase 2                                            |
| Gesture Handler 3 (hook API, renamed callbacks)                                                                                                     | Library has no RNGH imports (Slider uses `PanResponder`). Only `GestureHandlerRootView` in the example app, which is unchanged in v3              |
| Reanimated 4.7 + Worklets 0.13                                                                                                                      | Library uses only stable hooks; `jest.setup.ts` mock stays valid. Babel plugin entry `react-native-worklets/plugin` unchanged                     |
| expo-router: server output default when `web.output` is unset; web safe-area via CSS `env()`; navigation core rework                                | Example sets `web.output: "static"` already. _Verify_ ScreenContainer on web                                                                      |
| Android R8 on by default in release builds                                                                                                          | _Verify_ one release build of the example app                                                                                                     |
| iOS scene lifecycle / `UIWindow` now generated                                                                                                      | `apps/example/ios` is generated — delete and re-prebuild                                                                                          |
| Node >= 22.13 for tooling                                                                                                                           | `.nvmrc` says `22`; pin to `22.13` or newer minor to be explicit                                                                                  |
| On-device Storybook still peers on `@gorhom/bottom-sheet`                                                                                           | gorhom 5.2.14 has not been released against RNGH 3 — _verify_ the on-device Storybook UI opens; fallback is web Storybook only until Storybook 11 |

---

## 4. BottomSheet backend — decision and work

### 4.1 Decision: stay on `@expo/ui/community/bottom-sheet`

| Criterion                 | `@expo/ui` (current)                                           | `@swmansion/react-native-bottom-sheet`                      |
| ------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------- |
| Maturity                  | 7.7 M weekly downloads, released with every SDK                | 1.0 on 2026-11-13, 297 k weekly downloads                   |
| Extra peer for consumers  | None — same peer as SelectNative, SegmentedControl, DatePicker | A new native module; development build required             |
| Requirements              | Those of the Expo SDK                                          | RN >= 0.82, React >= 19.1.1, New Architecture only          |
| Look                      | OS-native (SwiftUI sheet, Material 3 sheet)                    | Drawn by us, identical on every platform                    |
| Android snap points       | Two (Material 3 limit)                                         | Unlimited                                                   |
| Keyboard                  | Handled (Android fix + `BottomSheetTextInput` in 58)           | Not handled (open request #134)                             |
| Handle, Android back      | Provided by the OS                                             | Handle is ours to draw                                      |
| Inline (non-modal) sheets | No                                                             | Yes                                                         |
| Work for us               | Arrives with SDK 58                                            | Rewrite three bodies, probe, specs, snapshots, tokens, docs |

Why stay:

- BottomSheet, SelectBottomSheet and ImagePickerSheet are plain modal
  sheets with at most two snap points. None of them uses what the
  alternative adds.
- The OS-native look, accessibility, Android back handling and Expo Go
  support are worth keeping for a component library.
- `@expo/ui` is the peer every other native component here already uses and
  it is improving fast: the 58 changelog carries more than a dozen sheet
  fixes and new props.
- The alternative has open issues that hit our use cases: a crash when a
  `"content"` detent is shorter than the previous one (#151), context loss
  in `ModalBottomSheet` (#61), GPU memory retained with large shadows on
  Android (#149).
- It does not meet the maturity rule (2.2).

### 4.2 Revisit when any of these holds

- We need more than two snap points on Android in a modal sheet (persistent
  sheets are covered separately in 4.3).
- The maintainer wants one branded look on all platforms instead of the
  OS-native one.
- The library is about three months past 1.0, with #151 closed and keyboard
  avoidance available.

The platform split (`bottom-sheet-body.{ios,android,web}.tsx`) keeps a later
swap contained, including an Android-only swap.

### 4.3 Persistent sheets — a separate component, later

`@expo/ui` only presents modal sheets, so a sheet pinned over a map with the
map still interactive behind it cannot be built on it. Consumers will need
that pattern. It ships as a **new, separate component** rather than as a mode
of `<BottomSheet>`:

| Component                               | Use                                     | Backend                                                     | Status           |
| --------------------------------------- | --------------------------------------- | ----------------------------------------------------------- | ---------------- |
| `BottomSheet`                           | General modal sheet                     | `@expo/ui`                                                  | Shipped          |
| `SelectBottomSheet`, `ImagePickerSheet` | Picker / actions                        | `@expo/ui` via `BottomSheet`                                | Shipped          |
| `InlineSheet` (working name)            | Sheet pinned over a map, list or player | `@swmansion/react-native-bottom-sheet` inline `BottomSheet` | Later initiative |

- Modal and persistent sheets are different patterns with different props
  (imperative present / dismiss and a backdrop versus a resting detent and
  no backdrop); one component switching backends would look and behave
  differently depending on a prop.
- The new package is an optional peer probed at runtime, so only consumers
  of `InlineSheet` install it and need a development build.
- Standard layout: own `inlineSheetColors` block, peer probe, per-platform
  bodies, spec with snapshots, stories, README with a `## Platform support`
  section, own `docs/INLINE-SHEET-PLAN.md`.
- Earliest start mid-January 2027 (about 8 weeks after the package's 1.0),
  after Phase 1. If the `"content"` detent crash (#151) is still open, the
  first version ships with fixed and percentage detents only.

### 4.4 Work in this initiative

What `@expo/ui` 58.1 actually exposes through `community/bottom-sheet`
(checked against its shipped types and source, 2026-12-22):

| Gap documented before                      | Reality in `@expo/ui` 58.1                                                                                                                             | Change                                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| iOS ignores `bottomSheetColors.background` | `backgroundStyle.backgroundColor` is applied with `presentationBackground`                                                                             | No code change — we already pass it. Docs corrected        |
| `radius` not applied anywhere              | Web applies the whole `backgroundStyle` to its panel                                                                                                   | Web body forwards `radius` as the top corner radii         |
| `backdrop` slot "web only"                 | No scrim color prop on any platform (`scrimColor` exists only on the low-level Compose `ModalBottomSheet`, which the community sheet does not forward) | Slot documented as reserved                                |
| `handle` slot "web only"                   | iOS + Android draw the OS handle; web derives it from the background's luminance                                                                       | Slot documented as reserved                                |
| Web backend                                | `vaul` replaced by an HTML `<dialog>` sheet                                                                                                            | Docs updated                                               |
| Inputs inside a sheet                      | `BottomSheetTextInput` is a re-export of RN `TextInput`; the native sheet handles the keyboard                                                         | `InputComponent` docs no longer point at gorhom            |
| `ref.present(index)`                       | Native `present()` takes no argument, so the index was silently dropped                                                                                | Bodies route `present(index)` through `snapToIndex(index)` |

Theming the Android scrim would mean rewriting the Android body on the
low-level `@expo/ui/jetpack-compose` `ModalBottomSheet`. Not done: it trades
the maintained community wrapper for our own state handling, for one color.

Remove the gorhom leftovers:

| File                                                                                 | Change                                                                                                |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `packages/ui-kraken/package.json`                                                    | Drop the unused optional peers `@gorhom/bottom-sheet` and `react-native-gesture-handler`              |
| `apps/example/app/_layout.tsx`                                                       | Remove `BottomSheetModalProvider`; keep `GestureHandlerRootView` only if on-device Storybook needs it |
| `apps/example/package.json`                                                          | `@gorhom/bottom-sheet` stays only as a Storybook on-device dependency, with a comment saying so       |
| `input/`, `currency-input/`, `select-bottom-sheet/`, `bottom-sheet/` JSDoc + READMEs | Replace gorhom references                                                                             |
| `bottom-sheet/README.md`, `docs/BOTTOM-SHEET-PLAN.md`                                | Update the per-platform color-slot support table                                                      |
| `.changeset/*.md`                                                                    | Minor bump (0.11.0): peer cleanup + color slots now honored on iOS / Android                          |

Chromatic baselines are not expected to change: stories render the sheet
closed.

---

## 5. Execution — branches and pull requests

Convention (unchanged): every branch is cut from a freshly pulled `main`,
never from another branch; one initiative = one PR; no stacked PRs; the
maintainer pushes. The phases are sequential — each starts after the
previous PR is merged.

### Phase 1 — `chore/deps-expo-sdk-58-upgrade`

1. Commit this plan.
2. `npx expo install expo@^58 --fix` in `apps/example`, then align
   `packages/ui-kraken` devDependencies to the same pins (table 2.3).
3. Tamagui 2.7.7 and Storybook 10.6.x in the same pass.
4. `npx expo-doctor`, delete `apps/example/ios`, re-prebuild, new dev build.
5. `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
6. Manual pass: components home on iOS, Android, web; on-device and web
   Storybook; the _verify_ rows in section 3.
7. Changeset (patch): dev-dependency alignment, no API change. Peer ranges
   untouched.
8. After merge: close the superseded Dependabot PRs (section 1.5).

#### Phase 1 — outcome (2026-12-22)

Started the same day instead of 2026-12-29: `expo` 58.1.3 (2026-12-12) pins
a set in which every version is at least 10 days old, so nothing had to
wait. `minimumReleaseAge: 10080` moved from Phase 3 into this phase so pnpm
enforces the rule during the install.

Resolved versions: `expo` 58.1.3, `react-native` 0.88.2, `react` 19.3.0,
`react-native-reanimated` 4.7.1, `react-native-worklets` 0.13.0,
`react-native-gesture-handler` 3.3.0, `@expo/ui` 58.1.2, `expo-router`
58.1.0, `tamagui` 2.7.7, `storybook` 10.6.10, `@storybook/react-native`
10.7.3, `jest-expo` 58.0.16.

Code changes the upgrade required:

- React Native 0.88 ships its strict TypeScript API. `TextInput` and
  `ActivityIndicator` are typed as function components, so instance types
  are now derived with `ComponentRef<typeof X>` (Input, CurrencyInput,
  Spinner) and those three exports carry an explicit type annotation.
- `packages/ui-kraken/tsconfig.json` turns `declaration` off for
  `tsc --noEmit`: story files infer types that reference React Native
  internals and cannot be emitted as declarations. Declaration errors in
  shipped code are still caught by `tsup` during `pnpm build`.
- `tsup` was bundling `expo-web-browser` (and with it `expo-modules-core`)
  into `dist` — already the case in the published 0.10.0. It is now
  external and declared as an optional peer, as are `@expo/ui` subpaths and
  `expo-image-picker`.

Verified: lint, typecheck, 1483 tests with 225 unchanged snapshots, library
build, `expo export --platform web`, Storybook web build. `expo-doctor`
passes 19 of 20 checks; the remaining one lists six packages whose newest
patch is under 7 days old (`expo` 58.1.5, `@expo/ui` 58.2.1, `expo-router`
58.1.2, `expo-linking`, `expo-splash-screen`, `react-native-worklets`
0.13.3) — to be bumped once they age past the gate.

Not verified yet (needs a device): iOS and Android development builds,
on-device Storybook, and the _verify_ rows in section 3.

### Phase 2 — `feat/bottom-sheet-adopt-expo-ui-58-props`

Section 4.4, end to end, with a minor changeset. Starts only after Phase 1
is merged (it depends on `@expo/ui` 58).

#### Phase 2 — outcome (2026-12-22)

Done as described in 4.4. `ui-kraken` gets a minor changeset: `radius` on
web, `present(index)` fix, optional peers `@gorhom/bottom-sheet` and
`react-native-gesture-handler` removed. Verified with lint, typecheck, 1491
tests and the library build. Device verification is deferred with the rest
of the initiative.

### Phase 3 — `chore/ci-fix-dependabot-and-document-maturity-rule`

Originally named `chore/deps-tighten-release-age`; renamed because the
7-day gate already landed in Phase 1.

#### Phase 3 — outcome (2026-12-22)

- **Dependabot.** Two independent reasons no Dependabot PR could go green:
  npm PRs change `package.json` without regenerating the pnpm 11 lockfile,
  and workflows triggered by Dependabot cannot read repository secrets
  (`CODECOV_TOKEN`, `CHROMATIC_PROJECT_TOKEN`). npm version updates are now
  off (`open-pull-requests-limit: 0`; security updates still open PRs), and
  GitHub Actions updates keep running monthly with a 7-day cooldown.
  Regenerating the lockfile from a workflow was rejected: it would run new
  packages' install scripts with a write token.
- **`AGENTS.md`.** New § Dependencies (maturity rule, Expo pins, manual
  update routine, external optional peers, peer ranges). § Push updated:
  AI collaborators push their own feature branch; the maintainer opens and
  merges the PR.
- **Open Dependabot PRs.** #73, #77, #78, #80, #81, #83, #84, #85, #86, #88
  closed as superseded by Phase 1. #79 (`@types/node` 26) and #89 (jest 30)
  closed: routine npm bumps are manual now. #82 (`changesets/action` v2)
  stays open — it touches the OIDC publish path and is reviewed on its own
  after the release.

Left for the maintainer (repository settings, not code):

- Add `CODECOV_TOKEN` and `CHROMATIC_PROJECT_TOKEN` under Settings →
  Secrets and variables → Dependabot, so GitHub Actions PRs can pass CI.
- Branch protection on `main` requires 1 approving review, which a solo
  maintainer can only bypass. Set it to 0 if that is still the intent.

### Later initiatives

`InlineSheet` (section 4.3) → Tamagui 3 → Storybook 11 → Expo SDK 59 (with
Reanimated 4.8 / RNGH 3.5) → TypeScript 7. One plan document each. The BottomSheet backend is revisited
only under the conditions in 4.2.

---

## 6. Decisions

All recommendations below were accepted by the maintainer on 2026-12-22.

| #   | Decision                                                                                                                  | Outcome                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| D1  | BottomSheet backend                                                                                                       | **Decided 2026-12-22: stay on `@expo/ui`** (section 4)                                          |
| D2  | Phase 1 start date given `@expo/ui` 58.2.x is under 7 days old                                                            | Start on or after 2026-12-29                                                                    |
| D3  | Expo Go + OS-native sheet chrome                                                                                          | **Decided 2026-12-22: keep both.** Confirm in Phase 1 that `@expo/ui` components run in Expo Go |
| D4  | Library peer ranges (`react-native >=0.74`, `react-native-reanimated >=3.6.0`) are wider than what is tested (0.88 / 4.7) | Leave in Phase 1; narrow in a dedicated PR with its own changeset                               |
| D5  | Migrate `Slider` from `PanResponder` to Gesture Handler 3 hooks                                                           | Not in this initiative — it would make RNGH a required peer for Slider                          |
| D6  | Close the 10 superseded Dependabot PRs                                                                                    | After Phase 1 merges                                                                            |
