# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-12-07

### Fixed

- Fixed a CI-only test failure: the "cloud scripts" test restored its
  `ScriptLoader.loadList` spy immediately, but the component's skin effect
  re-runs `mountCallback` via `setTimeout(…, 1)`, so the real
  `cdn.tiny.cloud/1/no-api-key/…` script was injected afterwards and replaced
  `window.tinymce` with the cloud build for every later test in the page
  (cloud editors go read-only via online validation, which made the
  no-license-key test time out). The spy now stays active for a short grace
  period covering the deferred re-mount, and `vi.restoreAllMocks()` runs in
  `afterEach` as a safety net.
- Added the `repository` field to `package.json`
  (`git+https://github.com/thednp/tinymce-solid.git`): npm sigstore
  provenance validation rejects publishes whose `repository.url` is empty.
- Added "files" field to package.json.
- Reworked CI / publish workflows.

## [0.1.0] - 2026-12-06

### Added

- Added agent and machine-readable guidance through `AGENTS.md` (including the
  pre-release **Publish Check** checklist) and `llms.txt`.
- Added this `CHANGELOG.md` following the Keep a Changelog format.
- Added Vite+ as the unified toolchain for dependency management, formatting,
  linting, type checking, testing, and dev/build serving, configured through
  `pnpm-workspace.yaml` catalogs and the `vite.config.ts` `staged`/`fmt`/
  `lint`/`test` blocks.
- Added a root `vite.config.ts` (Vite+) that consolidates the former
  `vitest.config.ts` / `vitest.config-ui.ts` test setup.
- Added a `publish.yml` workflow that tests and publishes to npm with
  provenance on GitHub releases.
- Added `tw-animate-css` for the dropdown menu enter/exit animations.
- Added `@tailwindcss/vite` and Tailwind CSS v4 for the demo app.
- Added `unplugin-solid` (rolldown plugin) for the library build.
- Added `@solidjs/web` and `@solidjs/vite-plugin` for the Solid 2 runtime and
  plugin.
- Made `demo/` its own pnpm workspace package with its own `package.json`,
  `vite.config.ts` / `vite.config.docs.ts`, and `tsconfig.json`; demo-only
  dependencies (Kobalte, Tailwind, etc.) moved out of the root manifest.
- Added an `editorRef?: (editor: Editor | null) => void` prop, called with the
  TinyMCE instance on setup and with `null` on teardown, as the Solid 2-safe
  way to access the editor instance.
- Added `scriptLoading.nonce` support: the nonce is applied to the injected
  `<script>` tag(s) for CSP nonce-based policies.
- Added ~50 previously missing TinyMCE event props (`onPreInit`, `onDetach`,
  `onResizeWindow`, `onSwitchMode`, `onTableModified`, `onNewBlock`,
  `onAutocompleter*`, `onOpenNotification`, `onFormatApply`, …): event props
  are now derived from TinyMCE's own `Events.EditorEventMap` via a mapped
  type, so events added by future TinyMCE versions become props automatically.
  A bidirectional compile-time guard keeps the runtime `eventPropNames` list
  in sync with the types.

### Changed

- Migrated the demo styles from a Tailwind v3 JS config (`tailwind.config.js`,
  `postcss.config.js`) to Tailwind v4 CSS-first configuration in
  `demo/src/app.css` (`@import "tailwindcss"`, `@theme inline` tokens,
  `@custom-variant dark` for Kobalte's `[data-kb-theme="dark"]`, and
  `@import "tw-animate-css"`).
- Updated demo class names for Tailwind v4: `font-weight-600`/`font-weight-900`
  to `font-semibold`/`font-black`, `font-stretch-125`/`font-stretch-90` to the
  arbitrary form `font-stretch-[125%]`/`font-stretch-[90%]`, `min-w-8rem` to
  `min-w-32`, and the important modifier to suffix form (`h-[1.5rem]!`,
  `bg-transparent!`).
- Replaced the `tsup` + `tsup-preset-solid` build with `vp pack` (tsdown /
  rolldown) configured in the `pack` block of `vite.config.ts`, producing the
  same exports: `dist/index.js` + `dist/index.d.ts` (production ESM, JSX
  compiled by `unplugin-solid`), `dist/dev.js` (development ESM), and
  `dist/index.jsx` + `dist/dev.jsx` (JSX preserved via `jsx: "preserve"` for
  the `solid` export condition). The `package.json` exports map is unchanged.
- Updated scripts to use `vp`, `vpr`, and `vpx` (e.g. `vp test`, `vp check`,
  `vp pack`, `vp dev demo`, `vp build demo --config demo/vite.config.docs.ts`).
- Updated tests to import from `vite-plus/test` and the browser provider to
  `vite-plus/test/browser-playwright` (`playwright()`), as required by
  Vitest 5.
- Updated CI and CodeQL workflows to install and validate the project with
  `voidzero-dev/setup-vp` instead of pnpm/Deno/npm steps; CI and publish
  install the Playwright browser (`vpx playwright install`) before the
  browser-mode test suite.
- Upgraded the TinyMCE dependency from 7.x to 8.x (`tinymce` `^8.11.1`); the
  wrapper now targets TinyMCE 8 (see the `cloudChannel` fix below).
- Migrated the demo app to Solid Start/SSR for development:
  `solidPlugin({ ssr: true, start: true })` in `demo/vite.config.ts`,
  `demo/src/Document.tsx` replaces the deleted `demo/index.html`, and
  `demo/env.ts` default-exports the (empty) env schema required by
  `start: true`, with the plugin-generated `demo/solid-env.d.ts` included in
  the demo `tsconfig.json`.
- Reworked the browser test suite so every assertion is awaited
  (`vi.waitUntil`) — failures gate the suite and Vitest reports no unhandled
  errors; each test disposes its render in `afterEach`, the keyboard-input
  test runs in its own file (fresh browser page), and `test/utils.test.ts`
  unit-tests `isTextareaOrInput` / `mergePlugins`. Coverage remains 100%
  statements/branches/functions/lines.
- Documented installation with npm, pnpm, bun, and vite-plus (in that order)
  in the README, and added a Contributing & Releasing section pointing at the
  Publish Check checklist in `AGENTS.md`.
- Migrated the library and demo to **Solid 2**: `solid-js` `^2.0.4` +
  `@solidjs/web` `^2.0.4` (web APIs such as `render`/`Dynamic`/`mergeProps`
  moved out of `solid-js/web`), `jsxImportSource: "@solidjs/web"`,
  `@solidjs/vite-plugin` `^3.0.1`, and `unplugin-solid` `^3.0.0` for `vp pack`.
  Removed 1.x-only APIs: `on`/`onMount` (now two-argument `createEffect` and
  `onSettled`), `splitProps` (now `omit`/`mergeProps`), and `startTransition`.
  Props are immutable in Solid 2, so the editor target element is kept in a
  local ref instead of assigning `ref={props.elementRef}`.
- Migrated the demo to `@kobalte/core` `^2.0.0` (subpath imports such as
  `@kobalte/core/color-mode`; `mergeDefaultProps` replaced by `mergeProps`
  from `@solidjs/web`) and added a `solid-js/web` → `@solidjs/web` resolve
  alias for transitive dependencies that still import the old subpath.
- Updated all dependencies to their latest compatible versions: `solid-js`
  `^2.0.4`, `@solidjs/web` `^2.0.4`, `tinymce` `^8.11.1`, `@kobalte/core`
  `^2.0.0`, `tailwindcss` and `@tailwindcss/vite` `^4.3.5`, root `typescript`
  `^7.0.2` (demo `^5.9.3`), `@types/node` `^26.6.11`, `playwright` `^1.65.2`,
  `unplugin-solid` `^3.0.0`, `@solidjs/vite-plugin` `^3.0.1`, Vite+ `1.9.0`
  (Vite `8.4.0`, Vitest `5.1.2`), and more.

### Removed

- Removed direct `vitest`, `@vitest/ui`, and `@vitest/coverage-istanbul`
  version pins; Vitest is provided by Vite+ through `vite-plus/test`.
- Removed the Deno-based `format`/`lint:code`/`fix:ts` scripts and the Deno
  CI step; use `vp fmt` / `vp lint` instead.
- Removed `tailwind.config.js`, `postcss.config.js`, `autoprefixer`,
  `postcss`, `tailwindcss-animate`, and the Tailwind v3 `tailwindcss` pin.
- Removed unused `jsdom` and `@testing-library/jest-dom` dev dependencies.
- Removed `tsup`, `tsup-preset-solid`, and `tsup.config.ts`; the library now
  builds with `vp pack`. Note: rolldown has no `drop` equivalent to tsup's
  `drop_console`, so the single `console.error` in `ScriptLoader2` is kept in
  production bundles.
- Removed the `prop-types` dependency and all runtime PropTypes validation:
  `src/components/EditorPropTypes.ts` became the types-only
  `src/components/EditorTypes.ts`, and the `EditorPropTypes` export was removed
  from `src/index.tsx` (event props are detected at runtime via the
  `eventPropTypes` marker map). `IAllProps` is unchanged.
- Removed the `badges.yml` workflow and the badge-update scripting (`badges`
  script); version badges are no longer auto-updated by CI.

### Fixed

- Removed a stale `@ts-expect-error` in the demo dropdown menu and replaced
  optional `catch (_e)` bindings with optional catch bindings to satisfy the
  Vite+ type-aware linter.
- Coverage `/* istanbul ignore ... */` comments no longer leak into the
  published bundles: the `@preserve` markers were removed from the source
  comments (istanbul still honors them at instrumentation time) and a small
  `strip-istanbul-comments` rolldown plugin in the `pack` block removes any
  remaining ones from `dist/*.js` / `dist/*.jsx` (sourcemaps are exempt).
- Replaced the deprecated `<Dynamic />` (TS6385) with `dynamic()` from
  `@solidjs/web` for the editor target element; `vp check` is now completely
  warning-free.
- Eliminated the Solid 2 `STRICT_READ_UNTRACKED` dev warnings in the browser
  console: `editor`, `currentContent`, and `boundHandlers` are now plain
  (non-reactive) variables since they are only read from imperative callbacks,
  the three `createEffect` callbacks only read their tracked compute value, and
  `<Dynamic>` no longer spreads `{...props}` onto the target element (which
  also stopped leaking props like `tinymceScriptSrc` as DOM attributes).
- Fixed the cloud fallback channel defaulting to `"7"` while the package ships
  TinyMCE 8: `cloudChannel` now defaults to `"8"` (and the `Version` type
  accepts `"8"`).
- Fixed a handler cleanup mismatch: `handleEditorChangeSpecial` was bound on
  `keyup` but unbound from `keypress` during teardown.
- Fixed the `rollbackTimer` signal type (`NodeJS.Timeout` →
  `ReturnType<typeof setTimeout>`).
- Fixed `data-disabled` / `data-skin` / `data-css` on the editor target not
  updating when the `disabled`, `skin`, or `contentCss` props change: Solid 2's
  `dynamic()` does not keep forwarded props reactive on the rendered element, so
  the attributes are now applied imperatively from a `createEffect`.
- Bumped the vendored TinyMCE bundle in `demo/public/tinymce` from 7.9.1 to
  8.11.1 (the demo now runs the same major version the package targets); the
  stale 7.x `tinymce.d.ts` in the repo also broke type resolution for the
  auto-derived event props (`onSidebarResizeStart` / `onSidebarResized` are
  not in TinyMCE 7's `EditorEventMap`).
- Fixed the `copy:tiny` script: its `.pnpm/tinymce@*` glob matched multiple
  installed versions and failed; it now removes the old copy and copies the
  resolved `node_modules/tinymce`.
- Fixed `build:docs` after the demo's Solid Start migration: `start: true`
  requires `env.ts` to default-export an env schema (now an empty object —
  the demo declares no custom env vars), and start mode hardcodes its output
  to `dist/client`, so the docs config builds in client start mode
  (prerendering `index.html`) and `build:docs` copies `demo/dist/client` into
  `docs/`. `demo/dist` is now gitignored and `demo/solid-env.d.ts` (generated
  by the plugin) is included in the demo tsconfig.
- Fixed `serve:docs` / `start`: `vp preview docs` treated `docs` as the project
  root and looked for `docs/dist`; the script now uses
  `vp preview --outDir docs --port 3000`.
- Clarified the "editor is disabled" console notice in the browser tests: the
  self-hosted script URL is served correctly from `demo/public/tinymce` (via
  `publicDir`); the notice comes from TinyMCE 8 disabling a self-hosted editor
  that has no `license_key: 'gpl'` (its commercial `licensekeymanager` plugin
  is not shipped in the npm package). The no-license-key test now asserts the
  resulting `readonly` mode, and the fixture's debug `console.log` and stale
  commented-out URLs were removed.
- Fixed a test-isolation leak that only showed on CI (internet access): the
  "cloud scripts" test restored its `ScriptLoader.loadList` spy immediately,
  but the component's skin effect re-runs `mountCallback` via
  `setTimeout(…, 1)`, so the real CDN script was injected afterwards and
  replaced `window.tinymce` with the cloud build for every later test in the
  page (cloud `no-api-key` editors go read-only via online validation, which
  made the no-license-key test time out). The spy now stays active for a
  short grace period (covering the deferred re-mount) and
  `vi.restoreAllMocks()` runs in `afterEach` as a safety net.
