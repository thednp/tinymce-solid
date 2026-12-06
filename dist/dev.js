import { createComponent, dynamic } from "@solidjs/web";
import { createEffect, createSignal, onCleanup, onSettled } from "solid-js";
const eventPropTypes = Object.fromEntries([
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
	"onScriptsLoad",
	"onScriptsLoadError",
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
	"onWheel"
].map((name) => [name, true]));
// src/Utils.ts
const isFunction = (x) => typeof x === "function";
const isEventProp = (name) => name in eventPropTypes;
const eventAttrToEventName = (attrName) => String(attrName.slice(2));
const configHandlers2 = (handlerLookup, on, off, adapter, prevProps, props, boundHandlers) => {
	const prevEventKeys = Object.keys(prevProps).filter(isEventProp);
	const currEventKeys = Object.keys(props).filter(isEventProp);
	const removedKeys = prevEventKeys.filter((key) => props[key] === void 0);
	const addedKeys = currEventKeys.filter((key) => prevProps[key] === void 0);
	removedKeys.forEach((key) => {
		const eventName = eventAttrToEventName(key);
		off(eventName, boundHandlers[eventName]);
		delete boundHandlers[eventName];
	});
	addedKeys.forEach((key) => {
		const wrappedHandler = adapter(handlerLookup, key);
		const eventName = eventAttrToEventName(key);
		boundHandlers[eventName] = wrappedHandler;
		on(eventName, wrappedHandler);
	});
};
const configHandlers = (editor, prevProps, props, boundHandlers, lookup) => configHandlers2(lookup, editor.on.bind(editor), editor.off.bind(editor), (handlerLookup, key) => (e) => handlerLookup(key)?.(e, editor), prevProps, props, boundHandlers);
let unique = 0;
const uuid = (prefix) => {
	const time = Date.now();
	const random = Math.floor(Math.random() * 1e9);
	unique++;
	return prefix + "_" + random + unique + String(time);
};
const isTextareaOrInput = (element) => element !== null && (element.tagName.toLowerCase() === "textarea" || element.tagName.toLowerCase() === "input");
const normalizePluginArray = (plugins) => {
	if (typeof plugins === "undefined" || plugins === "") return [];
	return Array.isArray(plugins) ? plugins : plugins.split(" ");
};
const mergePlugins = (initPlugins, inputPlugins) => normalizePluginArray(initPlugins).concat(normalizePluginArray(inputPlugins));
const isBeforeInputEventAvailable = () => globalThis.InputEvent && typeof InputEvent.prototype.getTargetRanges === "function";
const isInDoc = (elem) => {
	if (!("isConnected" in Node.prototype)) {
		let current = elem;
		let parent = elem.parentNode;
		while (parent != null) {
			current = parent;
			parent = current.parentNode;
		}
		return current === elem.ownerDocument;
	}
	return elem.isConnected;
};
const setMode = (editor, mode) => {
	if (editor !== void 0) {
		if (editor.mode != null && typeof editor.mode === "object" && typeof editor.mode.set === "function") editor.mode.set(mode);
		else editor.setMode(mode);
	}
};
// src/ScriptLoader2.ts
const injectScriptTag = (doc, item, handler) => {
	const scriptTag = doc.createElement("script");
	scriptTag.referrerPolicy = "origin";
	scriptTag.type = "application/javascript";
	scriptTag.id = item.id;
	scriptTag.src = item.src;
	scriptTag.async = item.async ?? false;
	scriptTag.defer = item.defer ?? false;
	if (item.nonce) scriptTag.setAttribute("nonce", item.nonce);
	const loadHandler = () => {
		scriptTag.removeEventListener("load", loadHandler);
		scriptTag.removeEventListener("error", errorHandler);
		handler(item.src);
	};
	const errorHandler = (err) => {
		scriptTag.removeEventListener("load", loadHandler);
		scriptTag.removeEventListener("error", errorHandler);
		handler(item.src, err);
	};
	scriptTag.addEventListener("load", loadHandler);
	scriptTag.addEventListener("error", errorHandler);
	if (doc.head) doc.head.appendChild(scriptTag);
};
const createDocumentScriptLoader = (doc) => {
	let lookup = {};
	const scriptLoadOrErrorHandler = (src, err) => {
		const item = lookup[src];
		item.done = true;
		item.error = err;
		for (const h of item.handlers) h(src, err);
		item.handlers = [];
	};
	const loadScripts = (items, success, failure) => {
		const failureOrLog = (err) => failure !== void 0 ? failure(err) : console.error(err);
		if (items.length === 0) {
			failureOrLog(/* @__PURE__ */ new Error("At least one script must be provided"));
			return;
		}
		let successCount = 0;
		let failed = false;
		const loaded = (_src, err) => {
			if (failed) return;
			if (err) {
				failed = true;
				failureOrLog(err);
			} else if (++successCount === items.length) success();
		};
		for (const item of items) {
			const existing = lookup[item.src];
			if (existing) {
				if (existing.done) loaded(item.src, existing.error);
				else existing.handlers.push(loaded);
			} else {
				const id = uuid("tiny-");
				lookup[item.src] = {
					id,
					src: item.src,
					done: false,
					error: null,
					handlers: [loaded]
				};
				injectScriptTag(doc, {
					id,
					...item
				}, scriptLoadOrErrorHandler);
			}
		}
	};
	const deleteScripts = () => {
		for (const item of Object.values(lookup)) {
			const scriptTag = doc.getElementById(item.id);
			if (scriptTag != null && scriptTag.tagName === "SCRIPT") scriptTag.parentNode?.removeChild(scriptTag);
		}
		lookup = {};
	};
	const getDocument = () => doc;
	return {
		loadScripts,
		deleteScripts,
		getDocument
	};
};
const createScriptLoader = () => {
	const cache = [];
	const getDocumentScriptLoader = (doc) => {
		let loader = cache.find((l) => l.getDocument() === doc);
		if (loader === void 0) {
			loader = createDocumentScriptLoader(doc);
			cache.push(loader);
		}
		return loader;
	};
	const loadList = (doc, items, delay, success, failure) => {
		const doLoad = () => getDocumentScriptLoader(doc).loadScripts(items, success, failure);
		if (delay > 0) setTimeout(doLoad, delay);
		else doLoad();
	};
	const reinitialize = () => {
		for (let loader = cache.pop(); loader != null; loader = cache.pop()) loader.deleteScripts();
	};
	return {
		loadList,
		reinitialize
	};
};
const ScriptLoader = createScriptLoader();
// src/TinyMCE.ts
const getTinymce = (view) => {
	const global = view;
	return global && global.tinymce ? global.tinymce : null;
};
// src/components/Editor.tsx
const Editor = (props) => {
	const [id] = createSignal(props.id || uuid("solid-tinymce-editor"));
	const initialValue = () => props.initialValue;
	const value = () => props.value || "";
	const skin = () => props.skin || "oxide";
	const tagName = () => props.tagName || "div";
	const contentCss = () => props.contentCss || "default";
	const disabled = () => props.disabled || false;
	let editor;
	let currentContent;
	const [rollbackTimer, setRollbackTimer] = createSignal();
	const [valueCursor, setValueCursor] = createSignal();
	let boundHandlers = {};
	let elementRef;
	const setElementRef = (el) => {
		elementRef = el;
	};
	const view = () => elementRef?.ownerDocument.defaultView ?? window;
	const getInitialValue = () => {
		if (typeof initialValue() === "string") return initialValue();
		else if (typeof value() === "string") return value();
		else return "";
	};
	const getScriptSources = () => {
		const async = props.scriptLoading?.async;
		const defer = props.scriptLoading?.defer;
		const nonce = props.scriptLoading?.nonce;
		if (props.tinymceScriptSrc !== void 0) {
			if (typeof props.tinymceScriptSrc === "string") return [{
				src: props.tinymceScriptSrc,
				async,
				defer,
				nonce
			}];
			return props.tinymceScriptSrc.map((item) => {
				if (typeof item === "string") return {
					src: item,
					async,
					defer,
					nonce
				};
				else return item;
			});
		}
		const channel = props.cloudChannel || "8";
		return [{
			src: `https://cdn.tiny.cloud/1/${props.apiKey ? props.apiKey : "no-api-key"}/tinymce/${channel}/tinymce.min.js`,
			async,
			defer,
			nonce
		}];
	};
	const bindHandlers = (prevProps) => {
		if (editor !== void 0) {
			const tinyEditor = editor;
			configHandlers(tinyEditor, prevProps, props, boundHandlers, (key) => props[key]);
			const isValueControlled = (p) => p.onEditorChange !== void 0 || p.value !== void 0;
			const wasControlled = isValueControlled(prevProps);
			const nowControlled = isValueControlled(props);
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
	const errorHandler = (err) => {
		props.onScriptsLoadError?.(err);
	};
	const initialise = (attempts = 0) => {
		const target = elementRef;
		if (!target) return;
		if (!isInDoc(target)) {
			if (attempts === 0) setTimeout(() => initialise(1), 1);
			else if (attempts < 100) setTimeout(() => initialise(attempts + 1), 100);
			else throw new Error("tinymce can only be initialised when in a document");
			return;
		}
		const tinymce = getTinymce(view());
		if (!tinymce) throw new Error("tinymce should have been loaded into global scope");
		const finalInit = {
			...props.init,
			selector: void 0,
			target,
			skin: skin(),
			content_css: contentCss(),
			readonly: props.disabled,
			inline: props.inline,
			plugins: mergePlugins(props.init?.plugins, props.plugins),
			toolbar: props.toolbar ?? props.init?.toolbar,
			...props.licenseKey ? { license_key: props.licenseKey } : {},
			setup: (ed) => {
				editor = ed;
				props.editorRef?.(ed);
				bindHandlers({});
				if (props.inline && !isTextareaOrInput(target)) ed.once("PostRender", (_evt) => {
					ed.setContent(getInitialValue(), {
						no_events: true,
						event_name: _evt.type
					});
				});
				if (props.init && isFunction(props.init.setup)) props.init.setup(ed);
			},
			init_instance_callback: (ed) => {
				const initialValue = getInitialValue();
				let newCurrentValue = currentContent ?? ed.getContent();
				if (newCurrentValue !== initialValue) {
					newCurrentValue = initialValue;
					ed.setContent(initialValue);
					ed.undoManager.clear();
					ed.undoManager.add();
					ed.setDirty(false);
				}
				currentContent = newCurrentValue;
				const isDisabled = disabled() ?? false;
				setMode(ed, isDisabled ? "readonly" : "design");
				if (props.init && isFunction(props.init.init_instance_callback)) props.init.init_instance_callback(ed);
			}
		};
		if (!props.inline) target.style.visibility = "";
		if (isTextareaOrInput(target)) target.value = getInitialValue();
		tinymce.init(finalInit);
	};
	const mountCallback = () => {
		if (getTinymce(view()) !== null) initialise();
		else if (Array.isArray(props.tinymceScriptSrc) && props.tinymceScriptSrc.length === 0) props.onScriptsLoadError?.(/* @__PURE__ */ new Error("No `tinymce` global is present but the `tinymceScriptSrc` prop was an empty array."));
		else if (elementRef?.ownerDocument) ScriptLoader.loadList(elementRef.ownerDocument, getScriptSources(), props.scriptLoading?.delay ?? 0, successHandler, errorHandler);
	};
	const cleanUpCallback = (tinyEditor = editor, handlers = boundHandlers) => {
		if (typeof tinyEditor !== "undefined") {
			tinyEditor.off(changeEvents(), handleEditorChange);
			tinyEditor.off(beforeInputEvent(), handleBeforeInput);
			tinyEditor.off("keyup", handleEditorChangeSpecial);
			tinyEditor.off("keydown", handleBeforeInputSpecial);
			tinyEditor.off("NewBlock", handleEditorChange);
			Object.keys(handlers).forEach((eventName) => {
				tinyEditor.off(eventName, handlers[eventName]);
			});
			boundHandlers = {};
			tinyEditor.destroy();
			tinyEditor.remove();
			editor = void 0;
			props.editorRef?.(null);
		}
	};
	createEffect(() => value(), (newValue) => {
		if (newValue !== currentContent) {
			currentContent = newValue;
			editor?.setContent(newValue, {
				no_events: true,
				event_name: "input"
			});
		}
	});
	createEffect(() => skin(), () => {
		cleanUpCallback();
		setTimeout(mountCallback, 1);
	});
	createEffect(() => disabled(), (isDisabled) => {
		if (editor?.initialized) setMode(editor, isDisabled ? "readonly" : "design");
	});
	onSettled(mountCallback);
	onCleanup(cleanUpCallback);
	const changeEvents = () => {
		return getTinymce(view())?.Env?.browser?.isIE() ? "change keyup compositionend setcontent CommentChange" : "change input compositionend setcontent CommentChange";
	};
	const beforeInputEvent = () => {
		return isBeforeInputEventAvailable() ? "beforeinput SelectionChange" : "SelectionChange";
	};
	const handleEditorChange = (event) => {
		const tinyEditor = editor;
		if (tinyEditor && tinyEditor.initialized && !event.isDefaultPrevented()) {
			const newContent = tinyEditor.getContent();
			if (props.value !== void 0 && props.value !== newContent && props.rollback !== false) {
				if (!rollbackTimer()) {
					const newTimer = setTimeout(rollbackChange, typeof props.rollback === "number" ? props.rollback : 200);
					setRollbackTimer(newTimer);
				}
			}
			if (newContent !== currentContent) {
				currentContent = newContent;
				if (isFunction(props.onEditorChange)) props.onEditorChange(newContent, tinyEditor);
			}
		}
	};
	const rollbackChange = () => {
		const tinyEditor = editor;
		const value = props.value;
		if (tinyEditor && value && value !== currentContent) tinyEditor.undoManager.ignore(() => {
			tinyEditor.setContent(value);
			if (valueCursor() && (!props.inline || tinyEditor.hasFocus())) try {
				tinyEditor.selection.moveToBookmark(valueCursor());
			} catch {}
		});
		setRollbackTimer(void 0);
	};
	const handleBeforeInput = (event) => {
		const tinyEditor = editor;
		if (props.value !== void 0 && props.value === currentContent && tinyEditor && !event.isDefaultPrevented()) {
			if (!props.inline || tinyEditor.hasFocus()) try {
				setValueCursor(tinyEditor.selection.getBookmark(3));
			} catch {}
		}
	};
	const handleEditorChangeSpecial = (evt) => {
		if (evt.key === "Enter" || evt.key === "Backspace" || evt.key === "Delete") handleBeforeInput(evt);
	};
	const handleBeforeInputSpecial = (evt) => {
		if (evt.key === "Enter" || evt.key === "Backspace" || evt.key === "Delete") handleBeforeInput(evt);
	};
	createEffect(() => [
		disabled(),
		skin(),
		contentCss()
	], ([isDisabled, skinName, css]) => {
		const el = elementRef;
		if (el) {
			el.dataset.disabled = String(isDisabled);
			el.dataset.skin = skinName;
			el.dataset.css = css;
		}
	});
	const Target = dynamic(() => props.inline ? tagName() : "textarea");
	return createComponent(Target, {
		get id() {
			return id();
		},
		get "data-testid"() {
			return props.testid;
		},
		get tabIndex() {
			return props.tabIndex;
		},
		ref: setElementRef
	});
};
// src/index.tsx
var src_default = Editor;
export { src_default as default };
