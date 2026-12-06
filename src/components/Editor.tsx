import { createEffect, createSignal, onCleanup, onSettled } from "solid-js";
import { dynamic } from "@solidjs/web";
import { type ScriptItem, ScriptLoader } from "../ScriptLoader2";
import { getTinymce } from "../TinyMCE";
import {
  configHandlers,
  isBeforeInputEventAvailable,
  isFunction,
  isInDoc,
  isTextareaOrInput,
  mergePlugins,
  setMode,
  uuid,
} from "../Utils";
import {
  EditorOptions,
  IAllProps,
  InitOptions,
  OmittedInitProps,
  Version,
  // IProps,
} from "./EditorTypes";
import { Bookmark, Editor as TinyMCEEditor, EditorEvent } from "tinymce";

export const Editor = (props: Partial<IAllProps>) => {
  const [id] = createSignal(props.id || uuid("solid-tinymce-editor"));
  const initialValue = () => props.initialValue;
  const value = () => props.value || "";
  const skin = () => props.skin || "oxide";
  const tagName = () => props.tagName || "div";
  const contentCss = () => props.contentCss || "default";
  const disabled = () => props.disabled || false;
  // Plain (non-reactive) state: these are only read from imperative callbacks
  // and the effect callbacks, which run untracked in Solid 2.
  let editor: TinyMCEEditor | undefined;
  // Initialized lazily by the value effect below; reading `value()` eagerly
  // here would read the caller's signal in an untracked render scope (Solid 2).
  let currentContent: string | undefined;
  const [rollbackTimer, setRollbackTimer] = createSignal<ReturnType<typeof setTimeout>>();
  const [valueCursor, setValueCursor] = createSignal<Bookmark>();
  let boundHandlers: Record<string, (event: EditorEvent<unknown>) => unknown> = {};
  // Solid 2 props are immutable, so the element ref is kept locally instead
  // of assigning `ref={props.elementRef}` back into props.
  let elementRef: HTMLDivElement | HTMLTextAreaElement | undefined;
  const setElementRef = (el: HTMLDivElement | HTMLTextAreaElement) => {
    elementRef = el;
  };
  const view = () => elementRef?.ownerDocument.defaultView ?? /* istanbul ignore next */ window;

  const getInitialValue = () => {
    /* istanbul ignore else */
    if (typeof initialValue() === "string") {
      return initialValue() as string;
    } else if (typeof value() === "string") {
      return value();
    } else {
      return "";
    }
  };
  const getScriptSources = (): ScriptItem[] => {
    const async = props.scriptLoading?.async;
    const defer = props.scriptLoading?.defer;
    const nonce = props.scriptLoading?.nonce;
    /* istanbul ignore next */
    if (props.tinymceScriptSrc !== undefined) {
      /* istanbul ignore next */
      if (typeof props.tinymceScriptSrc === "string") {
        return [{ src: props.tinymceScriptSrc, async, defer, nonce }];
      }
      // multiple scripts can be specified which allows for hybrid mode
      /* istanbul ignore next - this should be covered but the browser mode won't register this part */
      return (props.tinymceScriptSrc as string[] | ScriptItem[]).map((item) => {
        if (typeof item === "string") {
          // async does not make sense for multiple items unless
          // they are not dependent (which will be unlikely)
          return { src: item, async, defer, nonce };
        } else {
          return item;
        }
      });
    }

    // fallback to the cloud when the tinymceScriptSrc is not specified;
    // default to channel 8, the TinyMCE major version this package ships with
    // (this code only runs when no tinymce global is present yet, so there is
    // no runtime version to read here)
    const channel = (props.cloudChannel || "8") as Version;
    /* istanbul ignore next */
    const apiKey = props.apiKey ? props.apiKey : "no-api-key";
    const cloudTinyJs = `https://cdn.tiny.cloud/1/${apiKey}/tinymce/${channel}/tinymce.min.js`;
    return [{ src: cloudTinyJs, async, defer, nonce }];
  };

  const bindHandlers = (prevProps: Partial<IAllProps>) => {
    /* istanbul ignore else */
    if (editor !== undefined) {
      const tinyEditor = editor;

      // typescript chokes trying to understand the type of the lookup function
      configHandlers(tinyEditor, prevProps, props, boundHandlers, (key) => props[key]);
      // check if we should monitor editor changes
      const isValueControlled = (p: Partial<IAllProps>) =>
        p.onEditorChange !== undefined || p.value !== undefined;
      const wasControlled = isValueControlled(prevProps);
      const nowControlled = isValueControlled(props);
      /* istanbul ignore next - this should be covered but the browser mode won't register this part */
      if (!wasControlled && nowControlled) {
        tinyEditor.on(changeEvents(), handleEditorChange);
        tinyEditor.on(beforeInputEvent(), handleBeforeInput);
        tinyEditor.on("keydown", handleBeforeInputSpecial);
        tinyEditor.on("keyup", handleEditorChangeSpecial);
        tinyEditor.on("NewBlock", handleEditorChange);
      } else if (wasControlled && !nowControlled) {
        tinyEditor.off(changeEvents(), handleEditorChange);
        tinyEditor.off(beforeInputEvent(), handleBeforeInput);
        tinyEditor.off("keydown", handleBeforeInputSpecial);
        tinyEditor.off("keyup", handleEditorChangeSpecial);
        tinyEditor.off("NewBlock", handleEditorChange);
      }
    }
  };
  const successHandler = () => {
    props.onScriptsLoad?.();
    initialise();
  };
  /* istanbul ignore next - this should be covered but the browser mode won't register this part */
  const errorHandler = (err: unknown) => {
    // console.warn(err);
    props.onScriptsLoadError?.(err);
  };

  const initialise = (attempts = 0) => {
    const target = elementRef;
    /* istanbul ignore next */
    if (!target) {
      return; // Editor has been unmounted
    }
    /* istanbul ignore else */
    if (!isInDoc(target)) {
      // this is probably someone trying to help by rendering us offscreen
      // but we can't do that because the editor iframe must be in the document
      // in order to have state
      /* istanbul ignore next */
      if (attempts === 0) {
        // we probably just need to wait for the current events to be processed
        setTimeout(() => initialise(1), 1);
      } else if (attempts < 100) {
        // wait for ten seconds, polling every tenth of a second
        setTimeout(() => initialise(attempts + 1), 100);
      } else {
        // give up, at this point it seems that more polling is unlikely to help
        /* istanbul ignore next - this error is thrown on every HMR so we ignore it */
        throw new Error("tinymce can only be initialised when in a document");
      }
      return;
    }

    const tinymce = getTinymce(view());
    /* istanbul ignore next - this error is thrown on every HMR so we can ignore it */
    if (!tinymce) {
      throw new Error("tinymce should have been loaded into global scope");
    }

    const finalInit: EditorOptions = {
      ...(props.init as Omit<InitOptions, OmittedInitProps>),
      selector: undefined,
      target,
      skin: skin(),
      content_css: contentCss(),
      readonly: props.disabled,
      inline: props.inline,
      plugins: mergePlugins(props.init?.plugins, props.plugins),
      toolbar: props.toolbar ?? props.init?.toolbar,
      ...(props.licenseKey ? { license_key: props.licenseKey } : {}),
      setup: (ed) => {
        editor = ed;
        props.editorRef?.(ed);
        bindHandlers({});

        // When running in inline mode the editor gets the initial value
        // from the innerHTML of the element it is initialized on.
        // However we don't want to take on the responsibility of sanitizing
        // to remove XSS in the react integration so we have a chicken and egg
        // problem... We avoid it by sneaking in a set content before the first
        // "official" setContent and using TinyMCE to do the sanitization.
        if (props.inline && !isTextareaOrInput(target)) {
          ed.once("PostRender", (_evt) => {
            ed.setContent(getInitialValue(), {
              no_events: true,
              event_name: _evt.type,
            });
          });
        }

        /* istanbul ignore next */
        if (props.init && isFunction(props.init.setup)) {
          props.init.setup(ed);
        }
      },
      init_instance_callback: (ed) => {
        // check for changes that happened since tinymce.init() was called
        const initialValue = getInitialValue();
        /* istanbul ignore next */
        let newCurrentValue = currentContent ?? ed.getContent();
        /* istanbul ignore next - this should be covered but the browser mode won't register this part */
        if (newCurrentValue !== initialValue) {
          newCurrentValue = initialValue;
          // same as resetContent in TinyMCE 5
          ed.setContent(initialValue);
          ed.undoManager.clear();
          ed.undoManager.add();
          ed.setDirty(false);
        }
        currentContent = newCurrentValue;
        /* istanbul ignore next */
        const isDisabled = disabled() ?? false;
        /* istanbul ignore next */
        setMode(ed, isDisabled ? "readonly" : "design");
        // ensure existing init_instance_callback is called
        /* istanbul ignore next */
        if (props.init && isFunction(props.init.init_instance_callback)) {
          props.init.init_instance_callback(ed);
        }
      },
    };
    if (!props.inline) {
      target.style.visibility = "";
    }
    if (isTextareaOrInput(target)) {
      target.value = getInitialValue();
    }

    void tinymce.init(finalInit);
  };
  const mountCallback = () => {
    /* istanbul ignore else */
    if (getTinymce(view()) !== null) {
      initialise();
    } else if (Array.isArray(props.tinymceScriptSrc) && props.tinymceScriptSrc.length === 0) {
      props.onScriptsLoadError?.(
        new Error(
          "No `tinymce` global is present but the `tinymceScriptSrc` prop was an empty array.",
        ),
      );
    } else if (elementRef?.ownerDocument) {
      ScriptLoader.loadList(
        elementRef.ownerDocument,
        getScriptSources(),
        props.scriptLoading?.delay ?? 0,
        successHandler,
        errorHandler,
      );
    }
  };
  const cleanUpCallback = (
    tinyEditor: TinyMCEEditor | undefined = editor,
    handlers: Record<string, (event: EditorEvent<unknown>) => unknown> = boundHandlers,
  ) => {
    /* istanbul ignore next - this should be covered but the browser mode won't register this part */
    if (typeof tinyEditor !== "undefined") {
      tinyEditor.off(changeEvents(), handleEditorChange);
      tinyEditor.off(beforeInputEvent(), handleBeforeInput);
      // bound as "keyup" in bindHandlers, so unbind the same event here
      tinyEditor.off("keyup", handleEditorChangeSpecial);
      tinyEditor.off("keydown", handleBeforeInputSpecial);
      tinyEditor.off("NewBlock", handleEditorChange);
      Object.keys(handlers).forEach((eventName) => {
        tinyEditor.off(eventName, handlers[eventName]);
      });
      boundHandlers = {};
      tinyEditor.destroy();
      tinyEditor.remove();
      editor = undefined;
      props.editorRef?.(null);
    }
  };

  // Solid 2 runs effect callbacks untracked, so the callbacks below only read
  // the tracked compute value and plain (non-reactive) state.
  createEffect(
    () => value(),
    (newValue) => {
      /* istanbul ignore next - this should be covered but the browser mode won't register this part */
      if (newValue !== currentContent) {
        currentContent = newValue;
        editor?.setContent(newValue, { no_events: true, event_name: "input" });
      }
    },
  );

  createEffect(
    () => skin(),
    () => {
      cleanUpCallback();
      setTimeout(mountCallback, 1);
    },
  );

  createEffect(
    () => disabled(),
    (isDisabled) => {
      /* istanbul ignore next */
      if (editor?.initialized) {
        setMode(editor, isDisabled ? "readonly" : "design");
      }
    },
  );

  onSettled(mountCallback);
  onCleanup(cleanUpCallback);

  const changeEvents = () => {
    const isIE = getTinymce(view())?.Env?.browser?.isIE();
    /* istanbul ignore next */
    return isIE
      ? "change keyup compositionend setcontent CommentChange"
      : "change input compositionend setcontent CommentChange";
  };

  const beforeInputEvent = () => {
    /* istanbul ignore next */
    return isBeforeInputEventAvailable() ? "beforeinput SelectionChange" : "SelectionChange";
  };

  const handleEditorChange = (event: EditorEvent<unknown>) => {
    const tinyEditor = editor;
    /* istanbul ignore next - this should be covered but the browser mode won't register this part */
    if (tinyEditor && tinyEditor.initialized && !event.isDefaultPrevented()) {
      const newContent = tinyEditor.getContent();
      /* istanbul ignore next */
      if (props.value !== undefined && props.value !== newContent && props.rollback !== false) {
        // start a timer and revert to the value if not applied in time
        /* istanbul ignore next */
        if (!rollbackTimer()) {
          const newTimer = setTimeout(
            rollbackChange,
            typeof props.rollback === "number" ? props.rollback : 200,
          );
          setRollbackTimer(newTimer);
        }
      }

      /* istanbul ignore next */
      if (newContent !== currentContent) {
        currentContent = newContent;
        /* istanbul ignore next */
        if (isFunction(props.onEditorChange)) {
          props.onEditorChange(newContent, tinyEditor);
        }
      }
    }
  };

  /* istanbul ignore next - this should be covered but the browser mode won't register this part */
  const rollbackChange = () => {
    const tinyEditor = editor;
    /* istanbul ignore next */
    const value = props.value;
    /* istanbul ignore next */
    if (tinyEditor && value && value !== currentContent) {
      tinyEditor.undoManager.ignore(() => {
        tinyEditor.setContent(value);
        // only restore cursor on inline editors when they are focused
        // as otherwise it will cause a focus grab
        /* istanbul ignore next - this should be covered but the browser mode won't register this part */
        if (valueCursor() && (!props.inline || tinyEditor.hasFocus())) {
          try {
            tinyEditor.selection.moveToBookmark(valueCursor()!);
          } catch {
            /* ignore */
          }
        }
      });
    }
    /* istanbul ignore next */
    setRollbackTimer(undefined);
  };

  /* istanbul ignore next - this should be covered but the browser mode won't register this part */
  const handleBeforeInput = (event: EditorEvent<unknown>) => {
    const tinyEditor = editor!;
    /* istanbul ignore next - exact same reason */
    if (
      props.value !== undefined &&
      props.value === currentContent &&
      tinyEditor &&
      !event.isDefaultPrevented()
    ) {
      if (!props.inline || tinyEditor.hasFocus()) {
        try {
          // getBookmark throws exceptions when the editor has not been focused
          // possibly only in inline mode but I'm not taking chances
          // this.valueCursor = tinyEditor.selection.getBookmark(3);
          setValueCursor(tinyEditor.selection.getBookmark(3));
        } catch {
          /* ignore */
        }
      }
    }
  };

  /* istanbul ignore next - this should be covered but the browser mode won't register this part */
  const handleEditorChangeSpecial = (evt: EditorEvent<KeyboardEvent>) => {
    if (evt.key === "Enter" || evt.key === "Backspace" || evt.key === "Delete") {
      handleBeforeInput(evt);
    }
  };

  /* istanbul ignore next - this should be covered but the browser mode won't register this part */
  const handleBeforeInputSpecial = (evt: EditorEvent<KeyboardEvent>) => {
    if (evt.key === "Enter" || evt.key === "Backspace" || evt.key === "Delete") {
      handleBeforeInput(evt);
    }
  };

  // Solid 2's `dynamic()` does not keep props forwarded to the rendered
  // element reactive, so the reactive data-* attributes are applied
  // imperatively on the target element instead.
  createEffect(
    () => [disabled(), skin(), contentCss()] as const,
    ([isDisabled, skinName, css]) => {
      const el = elementRef;
      /* istanbul ignore else - the ref is assigned during render, before effects run */
      if (el) {
        el.dataset.disabled = String(isDisabled);
        el.dataset.skin = skinName;
        el.dataset.css = css;
      }
    },
  );

  // `dynamic()` is the Solid 2 replacement for the deprecated `<Dynamic />`.
  const Target = dynamic(() => (props.inline ? tagName() : "textarea"));

  return (
    /* istanbul ignore next */
    <Target
      id={id()}
      data-testid={props.testid}
      tabIndex={props.tabIndex}
      ref={setElementRef}
      // value={value()}
    />
  );
};
