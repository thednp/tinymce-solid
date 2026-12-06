import { IEvents, IIntegrationEvents } from "../Events";
import { Editor as TinyMCEEditor, TinyMCE } from "tinymce";
import { ScriptItem } from "../ScriptLoader2";

export type OmitStringIndexSignature<T> = {
  [K in keyof T as string extends K ? never : K]: T[K];
};

interface DoNotUse<T extends string> {
  __brand: T;
}

export type OmittedInitProps = "selector" | "target" | "readonly" | "license_key";

export type EditorOptions = Parameters<TinyMCE["init"]>[0];

export type InitOptions = Omit<OmitStringIndexSignature<EditorOptions>, OmittedInitProps> & {
  selector?: DoNotUse<"selector prop is handled internally by the component">;
  target?: DoNotUse<"target prop is handled internally by the component">;
  readonly?: DoNotUse<"readonly prop is overridden by the component, use the `disabled` prop instead">;
  license_key?: DoNotUse<"license_key prop is overridden by the integration, use the `licenseKey` prop instead">;
} & { [key: string]: unknown };

export type Version = `${"4" | "5" | "6" | "7" | "8"}${
  | ""
  | "-dev"
  | "-testing"
  | `.${number}`
  | `.${number}.${number}`}`;

export interface IProps {
  elementRef: HTMLDivElement | HTMLTextAreaElement;
  apiKey: string;
  id: string;
  testid: string; // testing-library attribute
  inline: boolean;
  initialValue: string;
  onEditorChange: (content: string, editor: TinyMCEEditor) => void;
  value: string;
  init: InitOptions;
  tagName: string;
  tabIndex: number;
  cloudChannel: Version;
  plugins: NonNullable<EditorOptions["plugins"]>;
  toolbar: NonNullable<EditorOptions["toolbar"]>;
  disabled: boolean;
  textareaName: string;
  tinymceScriptSrc: string | string[] | ScriptItem[];
  rollback: number | false;
  skin: "oxide" | "oxide-dark" | "tinymce-5" | "tinymce-5-dark";
  contentCss: "default" | "dark" | "document" | "tinymce-5" | "tinymce-5-dark" | "writer";
  scriptLoading: {
    async?: boolean;
    defer?: boolean;
    delay?: number;
    nonce?: string;
  };
  licenseKey: string;
  editorRef: (editor: TinyMCEEditor | null) => void;
}

export interface IAllProps extends Partial<IProps>, Partial<IEvents> {}

/**
 * Map of all supported TinyMCE event props (`onActivate`, `onAddUndo`, ...).
 * Used to detect event props at runtime; Solid relies on TypeScript types
 * instead of runtime PropTypes validation, so the values are just markers.
 */
export type IEventPropTypes = { [K in keyof IEvents]?: unknown };

const eventPropNames = [
  // INativeEvents
  "onBeforePaste",
  "onBlur",
  "onClick",
  "onCompositionEnd",
  "onCompositionStart",
  "onCompositionUpdate",
  "onContextMenu",
  "onCopy",
  "onCut",
  "onDblclick",
  "onDrag",
  "onDragDrop",
  "onDragEnd",
  "onDragGesture",
  "onDragOver",
  "onDrop",
  "onFocus",
  "onFocusIn",
  "onFocusOut",
  "onInput",
  "onKeyDown",
  "onKeyPress",
  "onKeyUp",
  "onMouseDown",
  "onMouseEnter",
  "onMouseLeave",
  "onMouseMove",
  "onMouseOut",
  "onMouseOver",
  "onMouseUp",
  "onPaste",
  "onSelectionChange",
  // ITinyEvents
  "onActivate",
  "onAddUndo",
  "onBeforeAddUndo",
  "onBeforeExecCommand",
  "onBeforeGetContent",
  "onBeforeRenderUI",
  "onBeforeSetContent",
  "onChange",
  "onClearUndos",
  "onCommentChange",
  "onDeactivate",
  "onDirty",
  "onExecCommand",
  "onGetContent",
  "onHide",
  "onInit",
  "onLoadContent",
  "onNodeChange",
  "onPostProcess",
  "onPostRender",
  "onPreProcess",
  "onProgressState",
  "onRedo",
  "onRemove",
  "onReset",
  "onSaveContent",
  "onSetAttrib",
  "onObjectResizeStart",
  "onObjectResized",
  "onObjectSelected",
  "onSetContent",
  "onShow",
  "onSubmit",
  "onUndo",
  "onVisualAid",
  "onSkinLoadError",
  "onThemeLoadError",
  "onModelLoadError",
  "onPluginLoadError",
  "onIconsLoadError",
  "onLanguageLoadError",
  // IIntegrationEvents
  "onScriptsLoad",
  "onScriptsLoadError",
  // NewEventProps — auto-derived from TinyMCE's Events.EditorEventMap (see
  // src/Events.ts); the guard below fails to compile if this list and the
  // types drift apart in either direction.
  "onAfterPreviewFormats",
  "onAfterProgressState",
  "onAfterScrollIntoView",
  "onAfterSetSelectionRange",
  "onAutocompleterEnd",
  "onAutocompleterStart",
  "onAutocompleterUpdate",
  "onBeforeObjectSelected",
  "onBeforeOpenNotification",
  "onBeforeinput",
  "onCloseWindow",
  "onDetach",
  "onDragstart",
  "onFormatApply",
  "onFormatRemove",
  "onGetSelectionRange",
  "onLongpress",
  "onLongpresscancel",
  "onNewBlock",
  "onNewCell",
  "onNewRow",
  "onOpenNotification",
  "onOpenWindow",
  "onPastePlainTextToggle",
  "onPastePostProcess",
  "onPastePreProcess",
  "onPlaceholderToggle",
  "onPreInit",
  "onPreviewFormats",
  "onRawSaveContent",
  "onResize",
  "onResizeWindow",
  "onScriptsLoaded",
  "onScroll",
  "onScrollIntoView",
  "onScrollWindow",
  "onSetSelectionRange",
  "onShowCaret",
  "onSidebarResizeStart",
  "onSidebarResized",
  "onSkinLoaded",
  "onSwitchMode",
  "onTableModified",
  "onTap",
  "onTouchcancel",
  "onTouchend",
  "onTouchmove",
  "onTouchstart",
  "onTypingUndo",
  "onWheel",
] as const satisfies readonly (keyof IEvents)[];

// Bidirectional compile-time guard: the runtime eventPropNames list must cover
// every IEvents key and contain no stale keys (e.g. after a TinyMCE upgrade
// adds or renames events).
type MissingEventProp = Exclude<keyof IEvents, (typeof eventPropNames)[number]>;
type StaleEventProp = Exclude<(typeof eventPropNames)[number], keyof IEvents>;
type AssertTrue<T extends true> = T;
export type AllEventsCovered = AssertTrue<
  MissingEventProp extends never ? (StaleEventProp extends never ? true : false) : false
>;

/** Same guard for the wrapper's own integration events (`onScriptsLoad`, ...). */
export type AllIntegrationEventsCovered = AssertTrue<
  Exclude<keyof IIntegrationEvents, (typeof eventPropNames)[number]> extends never ? true : false
>;

export const eventPropTypes: IEventPropTypes = Object.fromEntries(
  eventPropNames.map((name) => [name, true]),
);
