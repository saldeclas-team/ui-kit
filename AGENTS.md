# AGENTS.md — ui-kraken repo conventions

Rules for any human or AI collaborator working in this repo. **Read this before touching code.** Every skill in `.agents/skills/` assumes these rules and only adds domain-specific guidance on top — so if a skill contradicts this file, this file wins.

Read [`docs/PLAN.md`](./docs/PLAN.md) for the project roadmap and open decisions.

Task-specific skills (each has single responsibility — do not mix them):

- [`.agents/skills/creating-component-tamagui/SKILL.md`](./.agents/skills/creating-component-tamagui/SKILL.md) — building a visual/interactive component under `packages/ui-kraken/src/components/`.
- [`.agents/skills/creating-provider-tamagui/SKILL.md`](./.agents/skills/creating-provider-tamagui/SKILL.md) — building a React context provider under `packages/ui-kraken/src/provider/`.
- [`.agents/skills/naming-git-branches/SKILL.md`](./.agents/skills/naming-git-branches/SKILL.md) — naming a new git branch so its intent is legible from `gh pr list` alone.
- [`.agents/skills/drafting-pr-descriptions/SKILL.md`](./.agents/skills/drafting-pr-descriptions/SKILL.md) — at the end of an initiative, produce a ready-to-paste PR title and body matching the template, without the user having to ask.

---

## Repository layout

```
ui-kit/
├── packages/ui-kraken/     # The library published to npm as `ui-kraken`
│   └── src/
│       ├── tokens/         # Tokens schema + translator + defaults
│       ├── provider/       # UIKitProvider + useUIKit
│       ├── components/     # Every UI component (button/, card/, ...)
│       └── index.ts        # Public barrel (explicit named exports)
├── apps/example/           # Expo app for showcase + on-device Storybook
└── docs/PLAN.md            # Roadmap, locked decisions, open debates
```

## Non-negotiable rules

### Language

- **Everything ships in English.** Identifiers, prop names, type names, file names, folder names, code comments, README content, commit messages, PR descriptions, changesets, JSDoc. Do NOT mix Spanish or other languages into shipped code or public docs.
- The ONLY places where non-English text is acceptable: user-facing localized strings inside `apps/example/` demo screens (if we ever add them), and conversational messages in issues / PR discussions.
- This applies to placeholder / example content too: `<Button>Save</Button>`, not `<Button>Guardar</Button>`.

### Exports

- **NEVER `export default`.** Named exports only. The one exception is `apps/example/app/**/*.tsx` (Expo Router requires default exports on route components). ESLint enforces this.
- **NEVER `export *` in a barrel.** List every symbol explicitly so the API surface is precise and dead code stays detectable.
- Every folder with multiple exposable files has an `index.ts` that re-exports each public symbol by name.

### Naming

| Kind                                       | Case                                          | Example                                      |
| ------------------------------------------ | --------------------------------------------- | -------------------------------------------- |
| Files                                      | kebab-case                                    | `provider.tsx`, `use-ui-kit.ts`              |
| Folders                                    | kebab-case                                    | `components/button/`, `provider/`            |
| React components                           | PascalCase                                    | `Button`, `UIKitProvider`                    |
| Functions / hooks (hooks start with `use`) | camelCase                                     | `buildConfig`, `useUIKit`                    |
| Global constants                           | SCREAMING_SNAKE_CASE                          | `DEFAULT_TOKENS`                             |
| Types / interfaces                         | PascalCase                                    | `ButtonProps`, `Tokens`                      |
| Prop interfaces                            | `<ComponentName>Props`                        | `ButtonProps`                                |
| Grouped color prop                         | camelCase prop, PascalCase type               | prop `buttonColors: ButtonColors`            |
| Enums / union types                        | PascalCase for the type, camelCase for values | `type ButtonTone = "primary" \| "secondary"` |

Descriptive naming rules:

- **Boolean props read like statements** — `disabled`, `loading`, `isLoading`, `hasError` (not `disable`, `load`).
- **Callback props start with `on`** — `onPress`, `onLayout`, `onValueChange`.
- **Local handlers start with `handle`** — `const handlePress = () => ...`, wired as `onPress={handlePress}`.
- **Avoid abbreviations** unless universal (`props`, `id`, `url`, `api`, `hex`). Prefer `background` over `bg`, `configuration` over `cfg`, `error` over `err`.
- **Component filename matches the exported component in kebab-case** — `Button` exports from `button.tsx`, `UIKitProvider` from `provider.tsx`.

Filename suffixes that carry meaning:

- `*.styled.ts` — Tamagui styled primitives only
- `*-types.ts` — TypeScript type declarations only
- `*-context.tsx` — React context definitions
- `*.spec.ts(x)` — unit tests, co-located
- `*.stories.tsx` — Storybook stories

### Types

- `interface` for props / context values / extensible objects.
- `type` for unions, tuples, function signatures, aliases.
- Prop interfaces are named `<ComponentName>Props`.
- **`import type`** for type-only imports.
- **NEVER `any`.** Use `unknown` + narrowing or generics.

### Styling (library code only)

- Only Tamagui `styled()`. `StyleSheet.create()` from React Native is banned repo-wide (ESLint).
- Only theme tokens for colors, spacing, radius, typography. No hex literals in `*.styled.ts`.
- Tokens defined in `packages/ui-kraken/src/tokens/` are prefixed `$ui*` (e.g. `$uiButtonPrimaryBackground`, `$uiTextPrimary`, `$uiSpacingMd`, `$uiRadiusMd`) so they never collide with `@tamagui/config/v4` defaults.
- Interactive elements: minimum touch target 48 × 48 px.
- Press feedback on button-like elements: `pressStyle={{ scale: 0.98, opacity: 0.9 }}`.

### Animation (library code only)

- **Only `react-native-reanimated`.** RN's built-in `Animated` + `Easing` are banned in `packages/ui-kraken/src/**` (ESLint). Reanimated is a required peer dep (`>=3.6.0`); consumers already have it.
- Use `useSharedValue` for the animated value, `useAnimatedStyle` to bind it to a style object, and `withTiming` / `withRepeat` / `withSequence` / `withSpring` for the interpolation. Import `Animated` (default) from `react-native-reanimated` for the animated view component (`<Animated.View>` / `<Animated.Text>`).
- Cancel loops on unmount with `cancelAnimation(sharedValue)` in a `useEffect` cleanup.
- Tests use a hand-rolled reanimated mock in `packages/ui-kraken/jest.setup.ts` that stubs the API synchronously (worklets resolve to their end value immediately). No babel-plugin setup required in jest.
- **Why**: single animation stack across the library; better perf (worklets run on the UI thread by default); zero conflicts between components that mix RN `Animated` with reanimated in the same tree.

### Platform support

- **Every component must render on iOS + Android + Web.** `react-native-web` is an optional peer (landed 2026-07-24); consumers who want web opt in by installing it. Tamagui + RN primitives translate to DOM automatically — components typically "just work" without web-specific code.
- Any component that MUST opt out of a platform gates the feature at runtime with `Platform.OS !== "web"` (or the applicable check) and documents the limitation under a `## Platform support` section in that component's `README.md`. Don't preemptively write `.web.tsx` files — reach for platform shims only after verification proves you need one.
- Verification happens on-device during Phase 3 (Chromatic snapshots each story on a headless Chromium via `react-native-web`). Until Phase 3 lands, contributors verify manually with `pnpm --filter @ui-kraken/example web`.

### Color-override model (project convention)

**Tokens are per-component, NOT global.** There is no `primaryColor: string` at the theme root. Instead the provider (`UIKitProvider`) receives one block per component role:

```tsx
<UIKitProvider
  tokens={{
    buttonColors: {
      primary: { background: "#2563EB", label: "#FFFFFF" },
      secondary: { background: "#0EA5E9", label: "#FFFFFF" },
      outline: { border: "#2563EB", label: "#2563EB" },
      ghost: { label: "#2563EB" },
      destructive: { background: "#DC2626", label: "#FFFFFF" },
    },
    radius: 12,
    spacing: 8,
  }}
  dark={{ buttonColors: { primary: { background: "#3B82F6", label: "#FFFFFF" } } }}
  defaultTheme="system"
>
  <App />
</UIKitProvider>
```

Every component gets its own block (`buttonColors`, future `textColors`, `cardColors`, etc.), keyed by the component's variants. The slots inside each variant match the visible surfaces of that component — for Button that's `{ background?, label, border? }`; other components will define their own slot set.

**At the component instance**, the same block name is used to override — but scoped to the variant already selected:

```tsx
<Button.Primary buttonColors={{ background: "#FF6B00" }}>
  Override just the background — label falls back to the theme.
</Button.Primary>
```

Every field is optional. Missing slots inherit from the theme. Fallback order at render: per-instance override → provider-level `buttonColors[variant]` → shipped default (`DEFAULT_TOKENS`).

**Design rules for new components:**

- Ship the block under a name that matches the component role in plural + `Colors`: `buttonColors`, `cardColors`, `inputColors`.
- Each variant / hierarchy level is a key: `{ primary: {...}, secondary: {...} }` for variant-based components; `{ primary: string, secondary: string, tertiary: string }` for hierarchy-based components (like text and card layers).
- Do NOT add "state" slots per variant unless the state needs a distinct color (e.g. loading with a visible spinner tint). `disabled` / `loading` are handled uniformly by `opacity: 0.45` — no separate slot.
- Every color slot is a plain hex string in v0.2. Parser for `rgb()` / named colors comes later.

### Testing

- Co-locate `*.spec.ts(x)` next to every file with logic.
- `@testing-library/react-native` v14 (sync destructuring queries from `render`).
- Mock `@tamagui/core` and the component's own `*.styled.ts` when testing behavior.
- Every interactive element carries `testID`; assertions prefer `getByTestId`.
- **Snapshots required for every visual component.** Ship a `describe("snapshots")` block in the spec that iterates every variant × relevant axis (tone / size / state / color / intensity — whatever the component exposes), calling `expect(screen.toJSON()).toMatchSnapshot()` per case. See `button.spec.tsx` / `text.spec.tsx` for the pattern. Intentional snapshot changes: `pnpm --filter ui-kraken test -u`, review the `.snap` diff, commit both code and snapshot together.
- **Coverage gate is enforced by Codecov.** Every PR gets `codecov/patch` (new code must hit 80%) as a required check; `codecov/project` is configured in `codecov.yml` but does not post reliably in this repo (see [`docs/CODECOV-AND-SNAPSHOTS-PLAN.md`](./docs/CODECOV-AND-SNAPSHOTS-PLAN.md) "Known issue" section — do NOT try to promote it to required). Upload wired in `.github/workflows/ci.yml` via `codecov/codecov-action@v5`. Local threshold in `packages/ui-kraken/jest.config.cjs` catches the same regressions before push.
- **Visual regression is enforced by Chromatic** (`.github/workflows/chromatic.yml`). Every PR gets a `UI Tests` status check — Chromatic renders every Storybook story in headless Chromium, diffs pixels against the baseline on `main`, and posts a status. Intentional visual changes: open the PR, wait for Chromatic run, click through to the Chromatic UI, review each diff, accept — that acceptance becomes the new baseline when the PR merges. Storybook stories are therefore REQUIRED for visual components (they ARE the visual regression matrix). See [`docs/CHROMATIC-PLAN.md`](./docs/CHROMATIC-PLAN.md).

### `testID` propagation

- Every component prop interface includes `testID?: string`.
- Root uses `testID ?? "<component-name>"` (kebab-case default).
- Subelements derive: `` `${testID}-label` ``, `` `${testID}-left-icon` ``, `` `${testID}-loader` ``.

### Documentation

- README.md per component (props table + at least 3 usage examples), all in English.
- Comments explain WHY (non-obvious constraint, workaround, subtle invariant). Never explain WHAT — the code already does that.
- Component / prop `description` in JSDoc — one sentence, present tense, describes the visible behavior. e.g. `/** Replaces the left icon with a loader and blocks presses. */`.
- Package.json `description` — one full sentence, English, describes what the package does and what it ships. This is what shows up on npm's search results and package page.

### npm publishing hygiene

- `packages/ui-kraken/package.json` is the public face of the library. Every field matters for npm search, security, and consumer DX. Do not merge changes that:
  - lower the `description` quality or truncate keywords,
  - remove `sideEffects: false` (breaks tree-shaking),
  - remove `types` from `exports` (breaks TypeScript autocomplete for consumers),
  - broaden the `files` include list (accidentally publishes tests, stories, or internal notes),
  - add `postinstall` / `preinstall` scripts (npm warns loudly and it's a supply-chain smell).
- Every publish is provenance-signed once OIDC lands (deferred — see docs/PLAN.md §4).

### Do NOT

- `console.log` in library code. Use `console.warn` / `console.error` for diagnostics that must surface.
- `require()` for source code (import instead). Allowed only for static assets — but ui-kraken currently ships none.
- `StyleSheet.create()` (banned by ESLint).
- `Animated` / `Easing` from `react-native` (banned by ESLint — use `react-native-reanimated` instead; see § Animation above).
- Ad-hoc `useState`-based form validation. When form components arrive, use `react-hook-form` + `zod` as peer dependencies.

### Performance

- `useMemo` on object literals passed into context providers.
- `useCallback` on functions passed to memoized children or into effect deps.
- Only add `React.memo` after profiling shows a real re-render problem.

### Dependencies

- **Maturity rule.** A package version must be at least **7 days** old before it enters the lockfile. `minimumReleaseAge: 10080` in `pnpm-workspace.yaml` enforces this at install time — do not lower it and do not add `minimumReleaseAgeExclude` entries without the maintainer's sign-off. A new **major** line waits about 8 weeks after its `.0` before adoption.
- **Expo SDK pins everything.** `react`, `react-native`, `react-native-reanimated`, `react-native-worklets`, `react-native-gesture-handler`, `react-native-screens`, `react-native-safe-area-context`, `react-native-web`, every `expo-*` and `@expo/*` package move together, to the versions the installed `expo` release pins. Never bump one of them on its own. `packages/ui-kraken` devDependencies mirror the versions in `apps/example`.
- **SDK upgrades are an initiative, not a bump.** Write a plan under `docs/` first (see [`docs/EXPO-SDK-58-MIGRATION-PLAN.md`](./docs/EXPO-SDK-58-MIGRATION-PLAN.md) for the shape), pick the newest `expo` release whose pins all satisfy the maturity rule, then run lint, typecheck, tests, build, `expo-doctor`, a web export and a Storybook web build before the device pass.
- **`expo-doctor` may list patches as "out of date"** for up to a week after Expo publishes them. That is the maturity rule working; bump them once they have aged.
- **Routine updates are manual.** Dependabot opens npm PRs for security alerts only (see `.github/dependabot.yml` for why). About once a month: `pnpm outdated -r`, then `npx expo install --check` in `apps/example`, update in one branch named `chore/deps-<what>`, and commit `pnpm-lock.yaml` together with the manifests.
- **Optional native peers stay external.** Anything loaded through a `try / catch require` probe must be listed in `external` in `packages/ui-kraken/tsup.config.ts` and declared as an optional peer dependency; otherwise it gets bundled into `dist`.
- **Peer dependency ranges are a public contract.** Widening or narrowing one is a deliberate change with its own changeset, never a side effect of a devDependency bump.

### Branches

- Format: `<type>/<scope>-<short-verb-phrase>` (all kebab-case, lowercase, ASCII).
- `<type>` matches the Conventional Commit types below.
- `<scope>` matches the future commit scope (`button`, `text`, `tokens`, `provider`, `example`, `ci`, `release`, `deps`, …).
- `<short-verb-phrase>` describes the change, not the trigger. Aim for 20–50 chars total.
- A reviewer scanning `gh pr list` should understand the intent without clicking. See the [`naming-git-branches`](./.agents/skills/naming-git-branches/SKILL.md) skill for the full rulebook, good/bad examples, and edge cases (releases, reverts, exploration).

### Commits

- Conventional Commits (enforced by commitlint on the `commit-msg` hook).
- `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `perf`, `build`, `revert`.
- Every change to `packages/ui-kraken/**` requires a changeset (`pnpm changeset`).

### Push

- **Feature branches:** an AI collaborator pushes its own branch once the work is committed and verified (`git push -u origin <branch>`), then hands over the PR title and body. **The maintainer opens and merges the PR.** Never force-push, and never push a branch you did not create in this session without being asked.
- **`main` is protected — never push to it directly.** All changes to `main`, without exceptions (feature / fix / doc / chore / one-liner), land via a pull request. GitHub branch protection on `main` blocks direct pushes and force-pushes and enforces the rule for admins too. If a local branch's upstream is set to `origin/main` (from a rename or a `git checkout main && checkout -b`), unset it (`git branch --unset-upstream`) before pushing — otherwise the push tries to fast-forward main and gets rejected.
- Before every push, verify with `git branch -vv` that the current branch tracks its OWN remote (or has no upstream yet), not `origin/main`.

### PR descriptions

- Every PR follows [`.github/PULL_REQUEST_TEMPLATE.md`](./.github/PULL_REQUEST_TEMPLATE.md). Fill Summary / Changes / Screenshots (or drop with a note) / Test plan, and complete the Standards checklist — uncheck items with a one-line justification instead of deleting rows.
- **AI collaborators**: when an initiative is done and committed, return the PR title + body **in the same message as the "done" report**, without waiting for the user to ask. See the [`drafting-pr-descriptions`](./.agents/skills/drafting-pr-descriptions/SKILL.md) skill for the trigger rules and the exact format.

---

## Quick reference — where different things live

| I need to…                                                             | Read this skill                                                                      | Files land in                                                                          |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| Build a visual/interactive component (Button, Card, Input)             | [`creating-component-tamagui`](./.agents/skills/creating-component-tamagui/SKILL.md) | `packages/ui-kraken/src/components/<name>/`                                            |
| Build a React context / provider (UIKitProvider, future ToastProvider) | [`creating-provider-tamagui`](./.agents/skills/creating-provider-tamagui/SKILL.md)   | `packages/ui-kraken/src/provider/` (or `providers/<name>/` once we have more than one) |
| Name a new git branch                                                  | [`naming-git-branches`](./.agents/skills/naming-git-branches/SKILL.md)               | n/a (git only)                                                                         |
| Draft the PR title and body after committing                           | [`drafting-pr-descriptions`](./.agents/skills/drafting-pr-descriptions/SKILL.md)     | n/a (chat handoff)                                                                     |
| Build a token schema / theme value                                     | (skill TBD)                                                                          | `packages/ui-kraken/src/tokens/`                                                       |
| Build a standalone hook                                                | (skill TBD)                                                                          | co-located with its consumer, or `packages/ui-kraken/src/hooks/` for shared ones       |

Every skill enforces this same file layout for its domain:

```
<domain-folder>/<name>/
├── <name>.tsx (or .ts)  # main logic
├── <name>.styled.ts     # ONLY if visual — Tamagui styled primitives
├── <name>-types.ts      # types only
├── <name>.spec.ts(x)    # tests
├── <name>.stories.tsx   # ONLY if visual — Storybook
├── README.md            # public docs
└── index.ts             # explicit named exports (never `export *`)
```
