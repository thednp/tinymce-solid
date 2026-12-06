/// <reference types="vite-plus/client" />

declare global {
  interface ImportMetaEnv {
    MODE: string;
    BASE_URL: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

// Solid 2 (`start: true`) requires env.ts to default-export the env schema:
// { server?: { VAR: schema }, client?: { VITE_VAR: schema } } with Standard
// Schema validators. This demo declares no custom env vars, so it's empty.
export default {};
