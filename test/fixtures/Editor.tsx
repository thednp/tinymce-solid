import SolidEditor, { type IAllProps } from "~/index";

// the root vite.config.ts sets `publicDir` to `demo/public`, so this URL is
// served from the vendored copy at demo/public/tinymce/tinymce.js
const tinymceURL = import.meta.env.BASE_URL + "tinymce/tinymce.js";

export const Editor = (props: IAllProps) => (
  <SolidEditor {...props} licenseKey="gpl" tinymceScriptSrc={tinymceURL} />
);
