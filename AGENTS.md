# tinymce-solid

## Project Overview

`tinymce-solid` is a SolidJS wrapper component around [TinyMCE](https://www.tiny.cloud/),
forked from the official `tinymce-react` component. The default export is the
`<Editor />` component from `src/index.tsx`; it loads the TinyMCE script
(cloud or self-hosted via `tinymceScriptSrc`), initializes the editor on a
target element, keeps the `value` prop in sync through `onEditorChange`, and
destroys the instance on unmount.

## Documentation

- [README](README.md): installation, quick start, and full prop reference.
- [Live demo](https://thednp.github.io/tinymce-solid): the `demo/` app deployed
  to GitHub Pages.
- [Changelog](CHANGELOG.md): release history.
- [Agent digest](llms.txt): machine-readable project summary.

## Project Map

- `src/index.tsx`: public entry; exports `Editor` and `IAllProps`.
- `src/components/Editor.tsx`: the `<Editor />` component implementation.
- `src/components/EditorTypes.ts`: prop types and `IAllProps` (TypeScript only;
  there is no runtime PropTypes validation anymore).
- `src/ScriptLoader2.ts`: TinyMCE script loading/reinitialization singleton.
- `src/Utils.ts`, `src/Events.ts`: helpers and event-name types.
- `demo/`: workspace package (own `package.json`, `vite.config.ts`,
  `vite.config.docs.ts`, `tsconfig.json`) with the Tailwind CSS v4 + Kobalte UI
  demo app, served by `vp dev demo` and built to `docs/` for GitHub Pages.
- `test/index.test.tsx`: browser-mode test suite (Vitest + Playwright chromium).
- `test/fixtures/Editor.tsx`: editor fixture loading the local TinyMCE bundle.
- `vite.config.ts`: Vite+ config — formatting, lint, types, tests, staged
  files, and the `pack` library build.
- `dist/`: generated package bundles and declarations; never edit by hand.

## Development Commands

Use Vite+ commands from the repository root:

```sh
vp install                 # Install dependencies after pulling changes.
vp check                   # Check formatting, lint, and TypeScript types.
vp check --fix             # Apply safe formatting and lint fixes.
vp test                    # Run the browser test suite once.
vp test watch              # Run tests in watch mode.
vp pack                    # Build the library into dist/ (see the `pack` block).
vp run dev                 # Serve the demo app on port 3000.
vp run build:docs          # Build the demo docs site into docs/.
vp toolchain               # Inspect active Vite+ tool versions.
```

`vp test`, `vp dev`, `vp build`, and `vp pack` are built-in commands. Use
`vp run <name>` when intentionally invoking a `package.json` script or
configured task with that name. Run TypeScript scripts with `vpx <file>`
rather than adding `tsx` or `ts-node`.

The library build is `vp pack` (tsdown/rolldown) configured in the `pack` block
of `vite.config.ts`. It reproduces the old tsup-preset-solid outputs:
`dist/index.js` + `dist/index.d.ts` (production ESM, JSX compiled by
`unplugin-solid`), `dist/dev.js` (development ESM), and `dist/index.jsx` +
`dist/dev.jsx` (JSX preserved for the `solid` export condition, via a
`jsx: "preserve"` transform). Do not reintroduce Deno, tsup, direct Vitest, or
standalone Vite commands into new work.

## Code Conventions

- Follow the existing strict TypeScript configuration; avoid `any` in new
  library code.
- Solid 2 conventions: `jsxImportSource` is `@solidjs/web`; web/DOM APIs
  (`render`, `Dynamic`, `mergeProps`, `ValidComponent`, `ComponentProps`)
  come from `@solidjs/web`, not `solid-js/web`. `solid-js` no longer exports
  `on`, `onMount`, `splitProps`, `startTransition`, or `mergeProps` — use
  `createEffect(compute, effectFn)` (two arguments), `onSettled` for
  mount-once work, and `omit`/`mergeProps` for prop splitting. Props are
  immutable in Solid 2: never assign into `props` (e.g. via
  `ref={props.elementRef}`); keep the element in a local ref instead.
- Keep relative source imports consistent with existing files, including their
  `.ts` extensions. Tests and the demo may use the `~` alias for `src` and the
  `@` alias for the repo root / `demo/`.
- The demo aliases `solid-js/web` → `@solidjs/web` because some transitive
  dependencies (e.g. `@solid-primitives/*`) still import it.
- Preserve the public `Editor` props, `IAllProps`, event handler signatures,
  and the script-loading behavior unless a reviewed change requires otherwise.
- Add or update JSDoc for public API changes and update `README.md` when
  consumer-facing behavior changes.
- The demo styles are Tailwind CSS v4 configured CSS-first in
  `demo/src/app.css` (`@import "tailwindcss"`, `@theme`, `@custom-variant`);
  there is no `tailwind.config.js`. Add new theme tokens there, not in a JS
  config file.

## Testing

Import test APIs from `vite-plus/test`. Tests run in a real browser (Playwright
chromium) because TinyMCE needs iframes; Vitest is provided by Vite+, so
neither `vitest` nor `@vitest/ui` is a direct dependency. Install the browser
once with `vp run install:playwright`.

Run `vp check` and `vp test` for source or test changes. The root lint
ignores `demo/` (it is its own workspace package); `npm run lint:types`
type-checks both the root and `demo/tsconfig.json`. Run `vp pack` when
changing package entry points, build configuration, declarations, or public
exports, and `vp run build:docs` for demo changes.

## Boundaries

- Always preserve unrelated and uncommitted user work.
- Always add regression tests for correctness fixes.
- Ask before adding dependencies, changing public API compatibility, altering
  package exports, or making broad architectural changes.
- Never commit secrets or edit `node_modules/`, `coverage/`, `dist/`, or
  `docs/` by hand.
- Never edit the generated Vite+ section by hand; `vp config` owns the
  content between its markers. Keep project-specific guidance outside them.

## Publish Check

Run this checklist before bumping the version or publishing a release
(the `publish.yml` workflow publishes to npm with provenance on GitHub
Release creation). Every item must pass; fix or stop if any fails.

- **Quality gates are green**: `vp check` reports 0 errors and 0 warnings,
  `npm run lint:types` (`tsc --noEmit` for the root and `demo/tsconfig.json`)
  is clean, and `vp test` passes with **100% statements, branches, functions,
  and lines coverage** and **no unhandled errors**.
- **Clean bundles**: run `vp pack`, then verify no `istanbul ignore` (or any
  other istanbul) comments leaked into the shipped JS:
  `grep -r istanbul dist --include='*.js' --include='*.jsx'` must return
  nothing (sourcemaps are exempt). Confirm `dist/` contains exactly the
  files the `package.json` exports map points to (`index.js` + `index.d.ts`,
  `dev.js`, `index.jsx`, `dev.jsx`).
- **Docs are in sync with the implementation**: `README.md`, `AGENTS.md`,
  `llms.txt`, and `CHANGELOG.md` describe the current public API, props
  (including auto-derived event props, `editorRef`, `scriptLoading.nonce`),
  and behavior; the changelog has an entry under the version being released.
  This repo has no `wiki/` folder — if one is ever added, keep it in sync
  too. Run `vp run build:docs` to confirm the demo docs site still builds.
- **Installation guide is complete and ordered**: `README.md` and any other
  `*.md` docs that show installation must cover **npm, pnpm, bun, and
  vite-plus (vp) in this exact order**.
- **No legacy tooling remains**: no Deno tooling anywhere — grep the
  manifests, configs, scripts, and workflows for `deno ` (e.g. `deno fmt`,
  `deno lint`, `deno task`); only historical changelog mentions are allowed.
  Vite+ (`vp`) owns formatting, linting, types, tests, and builds.
- **Manifest is release-ready**: `package.json` `version` is bumped and
  matches the changelog entry; all dependencies are up to date
  (`prepublishOnly` runs `vp up --latest` — review the diff, and ask before
  adding or removing dependencies per Boundaries); `exports`/`files`/`types`
  still match the `vp pack` outputs; no secrets anywhere in the repo or
  workflows.
- **Workflows are up to date and functional**: `.github/workflows/ci.yml`
  and `publish.yml` run `vp check` / `vp run build` / `vp test` /
  `vp pm publish --provenance`, and keep their `paths:` triggers in sync
  with files that affect the build. Because the test suite runs in browser
  mode, CI and publish must install the Playwright browser before `vp test`
  (`vpx playwright install` in CI, `vpx playwright install --with-deps
  chromium` in publish) — **but only as long as `playwright` is listed in
  `package.json` dependencies/devDependencies** (it currently is, in
  `devDependencies`). If Playwright is ever removed from the manifest, drop
  those install steps from the workflows in the same change.

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
