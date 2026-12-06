import { Editor as Editor$1, EditorEvent, Events, TinyMCE } from "tinymce";
type EventHandler<A> = (a: EditorEvent<A>, editor: Editor$1) => unknown;
type EEventHandler<K extends keyof Events.EditorEventMap> = EventHandler<Events.EditorEventMap[K]>;
interface INativeEvents {
  onBeforePaste: EEventHandler<"beforepaste">;
  onBlur: EEventHandler<"blur">;
  onClick: EEventHandler<"click">;
  onCompositionEnd: EEventHandler<"compositionend">;
  onCompositionStart: EEventHandler<"compositionstart">;
  onCompositionUpdate: EEventHandler<"compositionupdate">;
  onContextMenu: EEventHandler<"contextmenu">;
  onCopy: EEventHandler<"copy">;
  onCut: EEventHandler<"cut">;
  onDblclick: EEventHandler<"dblclick">;
  onDrag: EEventHandler<"drag">;
  onDragDrop: EEventHandler<"dragdrop">;
  onDragEnd: EEventHandler<"dragend">;
  onDragGesture: EEventHandler<"draggesture">;
  onDragOver: EEventHandler<"dragover">;
  onDrop: EEventHandler<"drop">;
  onFocus: EEventHandler<"focus">;
  onFocusIn: EEventHandler<"focusin">;
  onFocusOut: EEventHandler<"focusout">;
  onInput: EEventHandler<"input">;
  onKeyDown: EEventHandler<"keydown">;
  onKeyPress: EEventHandler<"keypress">;
  onKeyUp: EEventHandler<"keyup">;
  onMouseDown: EEventHandler<"mousedown">;
  onMouseEnter: EEventHandler<"mouseenter">;
  onMouseLeave: EEventHandler<"mouseleave">;
  onMouseMove: EEventHandler<"mousemove">;
  onMouseOut: EEventHandler<"mouseout">;
  onMouseOver: EEventHandler<"mouseover">;
  onMouseUp: EEventHandler<"mouseup">;
  onPaste: EEventHandler<"paste">;
  onSelectionChange: EEventHandler<"selectionchange">;
}
interface ITinyEvents {
  onActivate: EEventHandler<"activate">;
  onAddUndo: EEventHandler<"AddUndo">;
  onBeforeAddUndo: EEventHandler<"BeforeAddUndo">;
  onBeforeExecCommand: EEventHandler<"BeforeExecCommand">;
  onBeforeGetContent: EEventHandler<"BeforeGetContent">;
  onBeforeRenderUI: EventHandler<unknown>;
  onBeforeSetContent: EEventHandler<"BeforeSetContent">;
  onChange: EventHandler<unknown>;
  onClearUndos: EEventHandler<"ClearUndos">;
  onCommentChange: EventHandler<unknown>;
  onDeactivate: EEventHandler<"deactivate">;
  onDirty: EventHandler<unknown>;
  onExecCommand: EEventHandler<"ExecCommand">;
  onGetContent: EEventHandler<"GetContent">;
  onHide: EventHandler<unknown>;
  onInit: EEventHandler<"init">;
  onLoadContent: EEventHandler<"LoadContent">;
  onNodeChange: EEventHandler<"NodeChange">;
  onPostProcess: EventHandler<unknown>;
  onPostRender: EEventHandler<"PostRender">;
  onPreProcess: EventHandler<unknown>;
  onProgressState: EEventHandler<"ProgressState">;
  onRedo: EEventHandler<"Redo">;
  onRemove: EEventHandler<"remove">;
  onReset: EventHandler<unknown>;
  onSaveContent: EventHandler<unknown>;
  onSetAttrib: EventHandler<unknown>;
  onObjectResizeStart: EEventHandler<"ObjectResizeStart">;
  onObjectResized: EEventHandler<"ObjectResized">;
  onObjectSelected: EEventHandler<"ObjectSelected">;
  onSetContent: EEventHandler<"SetContent">;
  onShow: EventHandler<unknown>;
  onSubmit: EventHandler<unknown>;
  onUndo: EEventHandler<"Undo">;
  onVisualAid: EventHandler<unknown>;
  onSkinLoadError: EEventHandler<"SkinLoadError">;
  onThemeLoadError: EEventHandler<"ThemeLoadError">;
  onModelLoadError: EEventHandler<"ModelLoadError">;
  onPluginLoadError: EEventHandler<"PluginLoadError">;
  onIconsLoadError: EEventHandler<"IconsLoadError">;
  onLanguageLoadError: EEventHandler<"LanguageLoadError">;
}
/**
 * Events emitted by the wrapper itself (script loading), not by TinyMCE.
 */
interface IIntegrationEvents {
  onScriptsLoad: () => void;
  onScriptsLoadError: (err: unknown) => void;
}
type PropOf<K extends string> = `on${Capitalize<K>}`;
type KnownEventProps = keyof INativeEvents | keyof ITinyEvents | keyof IIntegrationEvents;
/**
 * Every event in TinyMCE's own `Events.EditorEventMap` that is not already
 * covered above becomes an `on*` prop automatically, so new TinyMCE events are
 * supported without touching this file. The case-insensitive comparison
 * suppresses duplicates (`onBeforepaste` vs `onBeforePaste`, `onKeydown` vs
 * `onKeyDown`); TinyMCE lowercases event names when dispatching, so the
 * capitalized prop names bind correctly. The bidirectional compile-time guard
 * in `EditorTypes.ts` keeps the runtime `eventPropNames` list in sync.
 */
type NewEventProps = { [K in keyof Events.EditorEventMap as K extends string ? Lowercase<PropOf<K>> extends Lowercase<KnownEventProps> ? never : PropOf<K> : never]: K extends string ? EEventHandler<K> : never; };
interface IEvents extends INativeEvents, ITinyEvents, IIntegrationEvents, NewEventProps {}
interface ScriptItem {
  src: string;
  async?: boolean;
  defer?: boolean;
  /** CSP nonce applied to the injected <script> tag, if any. */
  nonce?: string;
}
type OmitStringIndexSignature<T> = { [K in keyof T as string extends K ? never : K]: T[K]; };
interface DoNotUse<T extends string> {
  __brand: T;
}
type OmittedInitProps = "selector" | "target" | "readonly" | "license_key";
type EditorOptions = Parameters<TinyMCE["init"]>[0];
type InitOptions = Omit<OmitStringIndexSignature<EditorOptions>, OmittedInitProps> & {
  selector?: DoNotUse<"selector prop is handled internally by the component">;
  target?: DoNotUse<"target prop is handled internally by the component">;
  readonly?: DoNotUse<"readonly prop is overridden by the component, use the `disabled` prop instead">;
  license_key?: DoNotUse<"license_key prop is overridden by the integration, use the `licenseKey` prop instead">;
} & {
  [key: string]: unknown;
};
type Version = `${"4" | "5" | "6" | "7" | "8"}${"" | "-dev" | "-testing" | `.${number}` | `.${number}.${number}`}`;
interface IProps {
  elementRef: HTMLDivElement | HTMLTextAreaElement;
  apiKey: string;
  id: string;
  testid: string;
  inline: boolean;
  initialValue: string;
  onEditorChange: (content: string, editor: Editor$1) => void;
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
  editorRef: (editor: Editor$1 | null) => void;
}
interface IAllProps extends Partial<IProps>, Partial<IEvents> {}
declare const Editor: (props: Partial<IAllProps>) => import("@solidjs/web").JSX.Element;
export { type IAllProps, Editor as default };