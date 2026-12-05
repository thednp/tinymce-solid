# Design: TinyMCE 8 bridge modernization (approach C)

Date: 2026-12-05. Approved by user in-session ("lets go C then" / "ok").

## Context

`tinymce-solid` is a SolidJS wrapper around TinyMCE, ported from `tinymce-react`.
The installed TinyMCE is 8.11.1. The event bridge (`IEvents` in `src/Events.ts` +
the runtime `eventPropNames` marker map in `src/components/EditorTypes.ts`) was
ported manually from an old react-wrapper map and is missing ~43 TinyMCE-specific
events, and must be hand-synced on every TinyMCE upgrade.

Verified facts about TinyMCE 8.11.1 that shape the design:

- `EventDispatcher.dispatch` and `.off` lowercase event names
  (`const lcName = name.toLowerCase()`), so `editor.on("Click")` matches the
  native `click` event — event binding is **case-insensitive**. An auto-derived
  prop `on${Capitalize<K>}` binds correctly for any map key `K`.
- `Events.EditorEventMap` has 120 keys. `keyof GlobalEventHandlersEventMap`
  does not cover lowercase TinyMCE-native keys (`beforepaste`, `dragdrop`,
  `tap`, `longpress`, …), so casing-based exclusion against existing props is
  more reliable than DOM-lib key exclusion.

## Goals

1. Self-maintaining event surface: future TinyMCE events become props
   automatically; compile-time guard prevents drift between types and the
   runtime marker map in both directions.
2. Fix bridge bugs: cloud channel default (`"7"` → runtime major / `"8"`),
   keyup/keypress cleanup mismatch, CSP `nonce` support, typed timer.
3. DX: optional `editorRef` prop to access the editor instance.
4. Keep 100% test coverage; keep public API backward compatible (additive only).

## Design

### 1. Event surface (`src/Events.ts`, `src/components/EditorTypes.ts`)

```ts
// src/Events.ts
type PropOf<K extends string> = `on${Capitalize<K>}`;
type KnownEventProps = keyof INativeEvents | keyof ITinyEvents | keyof IIntegrationEvents;

type NewEventProps = {
  [
    K in keyof Events.EditorEventMap & string as Lowercase<
      PropOf<K>
    > extends Lowercase<KnownEventProps>
      ? never
      : PropOf<K>
  ]: EEventHandler<K>;
};

export interface IIntegrationEvents {
  onScriptsLoad: () => void;
  onScriptsLoadError: (err: unknown) => void;
}

export interface IEvents extends INativeEvents, ITinyEvents, IIntegrationEvents, NewEventProps {}
```

- `INativeEvents`/`ITinyEvents` stay as-is (backward-compatible names and types).
- The case-insensitive `Lowercase<...>` exclusion suppresses duplicate props
  (`onBeforepaste` vs `onBeforePaste`, `onKeydown` vs `onKeyDown`).
- New props added (~40): `onDetach`, `onPreInit`, `onNewBlock`, `onNewCell`,
  `onNewRow`, `onSwitchMode`, `onTableModified`, `onFormatApply`,
  `onFormatRemove`, `onAutocompleterStart/Update/End`,
  `onOpenNotification`, `onBeforeOpenNotification`, `onPastePreProcess`,
  `onPastePostProcess`, `onPastePlainTextToggle`, `onPlaceholderToggle`,
  `onPreviewFormats`, `onAfterPreviewFormats`, `onProgressState`(exists),
  `onAfterProgressState`, `onScrollIntoView`, `onAfterScrollIntoView`,
  `onGetSelectionRange`, `onSetSelectionRange`, `onAfterSetSelectionRange`,
  `onShowCaret`, `onLongpress`, `onLongpresscancel`, `onTap`,
  `onSidebarResizeStart`, `onSidebarResized`, `onResizeWindow`,
  `onScrollWindow`, `onCloseWindow`, `onOpenWindow`, `onScriptsLoaded`,
  `onSkinLoaded`, `onBeforeObjectSelected`, `onRawSaveContent`, …
  (exact list generated from the compiler and verified by the guard below).
- Runtime: extend `eventPropNames` in `EditorTypes.ts` with the new names once;
  make the guard bidirectional:
  ```ts
  type MissingFromRuntime = Exclude<keyof IEvents, (typeof eventPropNames)[number]>;
  type ExtraInRuntime = Exclude<(typeof eventPropNames)[number], keyof IEvents>;
  export type AllEventsCovered = AssertTrue<
    MissingFromRuntime extends never ? (ExtraInRuntime extends never ? true : false) : false
  >;
  ```
  A future TinyMCE event that lacks a runtime entry fails type-check.
- Runtime binding unchanged: `eventAttrToEventName` slices the prop name;
  TinyMCE lowercases on dispatch/off, so casing is safe.

### 2. Bridge fixes (`src/components/Editor.tsx`, `src/ScriptLoader2.ts`)

- `Version` type: add `"8"` to the major-version union.
- Cloud channel default:
  `props.cloudChannel || getTinymce(view())?.majorVersion || "8"` cast to `Version`.
- `cleanUpCallback`: `off("keypress", handleEditorChangeSpecial)` →
  `off("keyup", handleEditorChangeSpecial)` (matches the bind in `bindHandlers`).
- CSP: add `nonce?: string` to `IProps["scriptLoading"]` and to `ScriptItem`;
  `getScriptSources` threads `nonce: props.scriptLoading?.nonce`;
  `injectScriptTag` does `if (item.nonce) scriptTag.setAttribute("nonce", item.nonce)`.
- DX: add `editorRef?: (editor: TinyMCEEditor | null) => void` to `IProps`;
  call `props.editorRef?.(ed)` in `setup`, `props.editorRef?.(null)` in
  `cleanUpCallback`.
- `rollbackTimer`: `createSignal<ReturnType<typeof setTimeout>>()`.

### 3. Tests (`test/index.test.tsx`, browser mode)

New tests (existing tests cover the negative branches):

- A new auto-derived event prop fires end-to-end: `onPreInit` during init,
  `onDetach` on unmount.
- `editorRef` called with the editor instance after init, then `null` on unmount.
- `scriptLoading.nonce` is set on the injected `<script>` (check `.nonce` property).
- Cloud fallback URL contains `/tinymce/8/` (channel default).

Coverage must stay 100% statements/branches/functions/lines.

### 4. Docs

- README: `cloudChannel` default (runtime major version, `8` for this package),
  `Version` includes `"8"`; document `editorRef` and `scriptLoading.nonce`;
  note that all TinyMCE editor events are supported as `on*` props and are
  derived from `Events.EditorEventMap`; note new TinyMCE 8 init options
  (`onboarding`, `sandbox_iframes`, `color_map_raw`, `list_max_depth`, …)
  pass through `init` unchanged.
- CHANGELOG `[Unreleased]`: one entry for the modernization + fixes.
- Demo: no changes.

## Non-goals

- Removing IE/TinyMCE-4 fallback code (out of scope).
- Demo UI changes.
- Changing existing prop names/behavior (additive only).

## Validation

`vp check` (0 errors, 0 warnings), `tsc --noEmit` (root + demo), `vp test`
(8+ tests, 100% coverage), `vp pack` (dist free of istanbul comments),
`vp run build:docs`.
