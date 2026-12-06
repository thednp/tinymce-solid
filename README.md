# TinyMCE Component for SolidJS

[<img width="100%" src="https://raw.githubusercontent.com/thednp/tinymce-solid/main/banner.svg" alt="TinyMCE Component for SolidJS">](https://thednp.github.io/tinymce-solid)

[![Coverage Status](https://coveralls.io/repos/github/thednp/tinymce-solid/badge.svg)](https://coveralls.io/github/thednp/tinymce-solid)
[![ci](https://github.com/thednp/tinymce-solid/actions/workflows/ci.yml/badge.svg)](https://github.com/thednp/tinymce-solid/actions/workflows/ci.yml)
[![Npm Version](https://img.shields.io/npm/v/tinymce-solid)](https://www.npmjs.com/package/tinymce-solid)

## About

This package is a wrapper around [TinyMCE](https://github.com/tinymce/tinymce) to make it easier to use in a SolidJS / SolidStart application.

- If you need detailed documentation on TinyMCE, see: [TinyMCE Documentation](https://www.tiny.cloud/docs/tinymce/7/).
- This is a community developed package forked from the TinyMCE React, see: [Official TinyMCE React](https://github.com/tinymce/tinymce-react).
- For a quick test, check out the [demo](https://thednp.github.io/tinymce-solid).

## Quick Start Guide

### Installation

**npm**

```
npm install tinymce-solid
```

**pnpm**

```
pnpm install tinymce-solid
```

**bun**

```
bun add tinymce-solid
```

**vite-plus**

```
vp add tinymce-solid
```

### Basic Usage

#### SPA Mode

In your usual SolidJS SPA you can use **tinymce-solid** component like this.

```tsx
import { createSignal } from "solid-js";
import { type Editor as TinyEditor } from "tinymce";
import { Editor } from "tinymce-solid";

export default function App() {
  let editorRef: TinyEditor | null = null;
  const [content, setContent] = createSignal("");

  return (
    <main>
      <Editor
        apiKey="your-api-key"
        value={content()}
        editorRef={(editor) => (editorRef = editor)}
        init={{
          menubar: false,
          placeholder: "Write an epic story here...",
          plugins:
            "advlist advlist autolink lists link image charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime media table code help wordcount",
          toolbar:
            "undo redo | blocks | bold italic forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image code | removeformat | help",
        }}
        onEditorChange={(content: string, editor: TinyEditor) => {
          // you can also access the editor's content via its own accessor
          // const newContent = editor.getContent();
          setContent(content);
        }}
      />
    </main>
  );
}
```

#### SSR Mode

When using SolidJS 2 in SSR mode with `start` option, you may want to bring the `clientOnly` loader, since the TinyMCE editor uses mainly the DOM API.

```tsx
import { type IAllProps } from "tinymce-solid";
import { clientOnly } from "@solidjs/web";
import { type Component, createSignal } from "solid-js";

const Editor = clientOnly<Component<IAllProps>>(() => import("tinymce-solid"));

export default function App() {
  const [content, setContent] = createSignal("");

  return (
    <main>
      <Editor
        apiKey="your-api-key"
        value={content()}
        init={{
          menubar: false,
          placeholder: "Write an epic story here...",
          plugins:
            "advlist advlist autolink lists link image charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime media table code help wordcount",
          toolbar:
            "undo redo | blocks | bold italic forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image code | removeformat | help",
        }}
        onEditorChange={(newContent: string) => {
          setContent(newContent);
        }}
      />
    </main>
  );
}
```

### Properties

- _skin_: **reactive** - change the skin of the editor
- _contentCss_: **reactive** - change the styling of the content
- _disabled_: **reactive** - toggles the `disabled` property of the editor
- _value_: **reactive** - the actual content;
- _initialValue_: **reactive** - the initial content value;
- _onEditorChange_: `(content: string, editor: Editor) => void` - the callback you can use to update the parent state;
- _editorRef_: `(editor: Editor | null) => void` - called with the TinyMCE instance once the editor is set up, and with `null` when it is torn down, so you can hook into the instance for additional functionality;
- _cloudChannel_: the TinyMCE Cloud channel to load when `tinymceScriptSrc` is not set; defaults to `"8"`, the TinyMCE major version this package ships with;
- _scriptLoading_: `{ async?, defer?, delay?, nonce? }` - `nonce` is applied to the injected `<script>` tag, for use with a CSP nonce-based policy;
- **events**: every event from TinyMCE's own `EditorEventMap` is available as an `on*` prop (`onInit`, `onNodeChange`, `onPreInit`, `onResizeWindow`, `onSwitchMode`, `onTableModified`, …) - the list is derived from TinyMCE's types, so events added by newer TinyMCE versions are supported automatically; plus the wrapper's own `onScriptsLoad` / `onScriptsLoadError`;
- all other TinyMCE `init` options (including TinyMCE 8 additions like `onboarding`, `sandbox_iframes`, `color_map_raw`, `list_max_depth`) are passed through unchanged and are non-reactive, working as designed for the original TinyMCE React component.

### Some notes

- This package will automatically load the TinyMCE library and its dependencies by the use of the `tinymceScriptSrc` property;
- You can make use of the dark mode via TinyMCE skins: `skin="oxide-dark"` and `contentCss="dark"` properties, [the demo](https://thednp.github.io/tinymce-solid) is configured to make use of them via `createEffect`;
- Like the original React adaptation, this component allows you to hook into the TinyMCE instance via the `editorRef` prop (or the `onInit` event prop).
- We've added tests powered by Vitest browser mode (Playwright chromium), with 100% statement/branch/function/line coverage of the library source.

## Contributing & Releasing

See [AGENTS.md](AGENTS.md) for the architecture, development commands, and code
conventions. Before publishing a release, run the **Publish Check** checklist
in [AGENTS.md](AGENTS.md#publish-check): green quality gates (`vp check`,
`vp test` with 100% coverage and no unhandled errors), clean `dist/` bundles
(no istanbul comments), docs in sync, a release-ready `package.json`, and
functional CI/publish workflows.

## Issues

Have you found an issue with **tinymce-solid** or do you have a feature request? Open up an [issue](https://github.com/thednp/tinymce-solid/issues) and let us know or submit a [pull request](https://github.com/thednp/tinymce-solid/pulls).

_Note: For issues concerning TinyMCE please visit the [TinyMCE repository](https://github.com/tinymce/tinymce)._

## License

**tinymce-solid** is released under the [MIT License](https://github.com/thednp/tinymce-solid/blob/master/LICENSE).
