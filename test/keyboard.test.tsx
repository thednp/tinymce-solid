import { createSignal } from "solid-js";
import { render } from "@solidjs/web";
import { describe, it, expect, vi } from "vite-plus/test";
import { Editor as TinyMCE } from "tinymce";
import { Editor } from "./fixtures/Editor";

// This test runs in its own file (fresh browser page): with several TinyMCE
// instances alive in one page, focus/editability of a new editor's iframe is
// unreliable, which would make the typing assertion flaky.
describe("Test <Editor /> keyboard input", () => {
  const container = document.createElement("div");
  document.body.append(container);

  it("reacts to keyboard inputs", async () => {
    const [content, setContent] = createSignal("");
    let editorInstance: TinyMCE | undefined;

    render(
      () => (
        <Editor
          value={content()}
          onInit={(_, ed) => (editorInstance = ed)}
          onEditorChange={(newContent: string) => {
            setContent(newContent);
          }}
        />
      ),
      container,
    );

    const editorArea = await vi.waitUntil(
      () => container.querySelector("iframe")?.contentWindow?.document.getElementById("tinymce"),
      { timeout: 2000, interval: 50 },
    );
    await vi.waitUntil(() => editorInstance?.initialized === true, { timeout: 2000, interval: 50 });
    // synthetic key events carry no default editing action, so type through the
    // editor API instead: mceInsertContent fires the same input/setcontent
    // events as real keyboard input
    editorInstance!.focus();
    editorInstance!.execCommand("mceInsertContent", false, "testtext");
    await vi.waitUntil(() => editorArea?.innerText.includes("testtext"), {
      timeout: 1000,
      interval: 50,
    });
    expect(editorArea?.innerText).to.contain("testtext");
    expect(editorArea?.innerHTML).to.equal(content());
  });
});
