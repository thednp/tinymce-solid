import { createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { render } from "@solidjs/web";
import { describe, it, expect, beforeEach, afterEach, vi } from "vite-plus/test";
import { type IAllProps } from "~/index";

import { Editor } from "./fixtures/Editor";
import SolidEditor from "~/index";
import { ScriptLoader } from "~/ScriptLoader2";
import { Editor as TinyMCE } from "tinymce";

describe("Test <SolidEditor />", () => {
  const container = document.createElement("div");
  document.body.append(container);
  // dispose every render after each test so no editor instance leaks into
  // the next test (a live editor with a detached iframe breaks the next one)
  const disposers: (() => void)[] = [];
  const renderApp = (fn: () => JSX.Element) => {
    const dispose = render(fn, container);
    disposers.push(dispose);
    return dispose;
  };

  beforeEach(() => {
    container.innerHTML = "";
  });

  afterEach(() => {
    while (disposers.length > 0) disposers.pop()!();
    vi.restoreAllMocks();
  });

  it("loads cloud scripts from the TinyMCE 8 channel by default", async () => {
    // stub the actual load: the CDN build would replace the local `tinymce`
    // global for every later test in this page
    const loadSpy = vi.spyOn(ScriptLoader, "loadList").mockImplementation(() => {});
    renderApp(() => <SolidEditor />);
    await vi.waitUntil(() => loadSpy.mock.calls.length >= 1, { timeout: 1000, interval: 50 });
    // the cloud fallback defaults to the TinyMCE 8 channel
    expect(loadSpy.mock.calls[0]?.[1]?.[0]?.src).toContain("/tinymce/8/");
    // the skin effect re-runs mountCallback via setTimeout(…, 1): keep the mock
    // active long enough for that deferred call too, so the real cloud script
    // is never injected (on CI, with internet access, it would load and poison
    // window.tinymce for every later test in this page)
    await new Promise((r) => setTimeout(r, 50));
    for (const call of loadSpy.mock.calls) {
      expect(String(call[1]?.[0]?.src)).toContain("cdn.tiny.cloud");
    }
    loadSpy.mockRestore();
  });

  it("renders the editor target with DIV tag", () => {
    renderApp(() => <Editor inline />);
    const target = container.querySelector("div");

    expect(target).to.exist;
  });

  it("initializes inline mode on a DIV target with initialValue", async () => {
    let editorInstance: TinyMCE | undefined;
    renderApp(() => (
      <Editor
        inline
        initialValue="<p>inline-initial</p>"
        onInit={(_, ed) => (editorInstance = ed)}
      />
    ));

    // inline mode edits the DIV in place: no iframe is created
    expect(container.querySelector("div")).to.exist;
    expect(container.querySelector("iframe")).toBeNull();

    await vi.waitUntil(() => editorInstance?.initialized === true, { timeout: 2000, interval: 50 });
    // the initial value is snuck in on PostRender so TinyMCE sanitizes it
    await vi.waitUntil(() => editorInstance!.getContent().includes("inline-initial"), {
      timeout: 2000,
      interval: 50,
    });
    expect(editorInstance!.getContent()).to.contain("inline-initial");
  });

  it("initializes but disables a self-hosted editor without a license key", async () => {
    // TinyMCE 8 self-hosted requires `license_key: 'gpl'` (or a commercial
    // key): without either, core tries to load plugins/licensekeymanager (not
    // shipped in the npm package), logs the "editor is disabled" console error
    // and puts the editor in readonly mode. The script URL itself is fine —
    // it is served from demo/public/tinymce via `publicDir`.
    let editorInstance: TinyMCE | undefined;
    renderApp(() => (
      <SolidEditor
        tinymceScriptSrc={import.meta.env.BASE_URL + "tinymce/tinymce.js"}
        onInit={(_, ed) => (editorInstance = ed)}
      />
    ));

    await vi.waitUntil(() => editorInstance?.initialized === true, { timeout: 4000, interval: 50 });
    expect(container.querySelector("iframe")).to.exist;
    await vi.waitUntil(() => editorInstance!.mode.get() === "readonly", {
      timeout: 4000,
      interval: 50,
    });
    expect(editorInstance!.mode.get()).to.equal("readonly");
    expect(editorInstance!.getContent()).to.equal("");
  });

  it("removes TinyMCE instance on unmount", async () => {
    const [mounted, setMounted] = createSignal(true);
    renderApp(() => (
      <Show fallback={"Not mounted"} when={mounted()}>
        <Editor />
      </Show>
    ));

    const editorArea = await vi.waitUntil(
      () => container.querySelector("iframe")?.contentWindow?.document.getElementById("tinymce"),
      { timeout: 2000, interval: 50 },
    );
    expect(editorArea).to.exist;

    setMounted(false);
    await vi.waitUntil(() => container.querySelector("iframe") === null, {
      timeout: 2000,
      interval: 50,
    });
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("reinitializes the script loader on demand", async () => {
    const success = vi.fn();
    const src = "data:text/javascript;base64,dm9pZCAx";
    ScriptLoader.loadList(document, [{ src }], 0, success);
    await vi.waitUntil(() => success.mock.calls.length === 1, { timeout: 1000, interval: 50 });
    expect(document.head.querySelector(`script[src='${src}']`)).to.exist;

    ScriptLoader.reinitialize();
    expect(document.head.querySelector(`script[src='${src}']`)).toBeNull();
  });

  it("reacts to CONTENT changes", async () => {
    const [content, setContent] = createSignal("<p>Hello TinyMCE!</p>");

    renderApp(() => (
      <Editor
        value={content()}
        onEditorChange={(newContent: string) => {
          setContent(newContent);
        }}
      />
    ));

    const editorArea = await vi.waitUntil(
      () => container.querySelector("iframe")?.contentWindow?.document.getElementById("tinymce"),
      { timeout: 2000, interval: 50 },
    );
    await vi.waitUntil(() => editorArea?.innerText.includes("Hello TinyMCE!"), {
      timeout: 1000,
      interval: 50,
    });

    setContent("<p>New Content</p>");
    await vi.waitUntil(() => editorArea?.innerText.includes("New Content"), {
      timeout: 1000,
      interval: 50,
    });
    expect(editorArea?.innerText).to.contain("New Content");
  });

  it("reacts to theme changes", async () => {
    const [skin, setSkin] = createSignal<IAllProps["skin"]>("oxide");
    const [css, setCss] = createSignal<IAllProps["contentCss"]>("default");
    renderApp(() => <Editor skin={skin()} contentCss={css()} />);
    const textarea = container.querySelector("textarea");

    await vi.waitUntil(() => container.querySelector("iframe"), { timeout: 2000, interval: 50 });

    setSkin("oxide-dark");
    setCss("dark");
    await vi.waitUntil(
      () => textarea?.dataset.skin === "oxide-dark" && textarea?.dataset.css === "dark",
      { timeout: 2000, interval: 50 },
    );
    expect(textarea?.dataset.skin).to.equal("oxide-dark");
    expect(textarea?.dataset.css).to.equal("dark");

    setSkin("oxide");
    setCss("default");
    await vi.waitUntil(
      () => textarea?.dataset.skin === "oxide" && textarea?.dataset.css === "default",
      { timeout: 2000, interval: 50 },
    );
    expect(textarea?.dataset.skin).to.equal("oxide");
    expect(textarea?.dataset.css).to.equal("default");
  });

  it("reacts to DISABLED changes", async () => {
    let editorInstance: TinyMCE | undefined;
    const [disabled, setDisabled] = createSignal(false);

    renderApp(() => <Editor onInit={(_, ed) => (editorInstance = ed)} disabled={disabled()} />);
    const textarea = container.querySelector("textarea");

    await vi.waitUntil(() => container.querySelector("iframe"), { timeout: 2000, interval: 50 });
    expect(editorInstance).to.not.be.undefined;

    setDisabled(true);
    await vi.waitUntil(() => textarea?.dataset.disabled === "true", {
      timeout: 1000,
      interval: 50,
    });
    expect(textarea?.dataset.disabled).to.equal("true");

    setDisabled(false);
    await vi.waitUntil(() => textarea?.dataset.disabled === "false", {
      timeout: 1000,
      interval: 50,
    });
    expect(textarea?.dataset.disabled).to.equal("false");
  });

  it("binds auto-derived TinyMCE 8 event props (onPreInit, onResizeWindow)", async () => {
    const onPreInit = vi.fn();
    const onResizeWindow = vi.fn();
    renderApp(() => <Editor onPreInit={onPreInit} onResizeWindow={onResizeWindow} />);

    await vi.waitUntil(() => container.querySelector("iframe"), { timeout: 2000, interval: 50 });
    expect(onPreInit).toHaveBeenCalledTimes(1);
    expect(onResizeWindow).not.toHaveBeenCalled();

    // TinyMCE re-dispatches the native window resize as ResizeWindow
    window.dispatchEvent(new Event("resize"));
    await vi.waitUntil(() => onResizeWindow.mock.calls.length === 1, {
      timeout: 1000,
      interval: 50,
    });
  });

  it("calls editorRef with the editor instance, then null on unmount", async () => {
    const editorRef = vi.fn();
    const [mounted, setMounted] = createSignal(true);
    renderApp(() => (
      <Show fallback={"Not mounted"} when={mounted()}>
        <Editor editorRef={editorRef} />
      </Show>
    ));

    await vi.waitUntil(() => container.querySelector("iframe"), { timeout: 2000, interval: 50 });
    // editorRef fires in setup(), so the same instance reference initializes later
    const instance = editorRef.mock.calls[0]?.[0] as TinyMCE;
    expect(instance).toBeTruthy();
    await vi.waitUntil(() => instance.initialized === true, { timeout: 1000, interval: 50 });

    setMounted(false);
    await vi.waitUntil(() => editorRef.mock.calls.at(-1)?.[0] === null, {
      timeout: 1000,
      interval: 50,
    });
  });

  it("applies scriptLoading nonce to injected script tags", async () => {
    const success = vi.fn();
    ScriptLoader.loadList(
      document,
      [{ src: "data:text/javascript;base64,dm9pZCAw", nonce: "test-nonce-123" }],
      0,
      success,
    );
    await vi.waitUntil(() => success.mock.calls.length === 1, { timeout: 1000, interval: 50 });
    const tag = document.head.querySelector(
      "script[src^='data:text/javascript']",
    ) as HTMLScriptElement | null;
    expect(tag).to.exist;
    expect(tag?.nonce).to.equal("test-nonce-123");
    ScriptLoader.reinitialize();
  });
});
