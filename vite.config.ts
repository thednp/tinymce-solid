import { resolve } from "node:path";
import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";
import solid from "@solidjs/vite-plugin";
import solidPack from "unplugin-solid/rolldown";

const entry = resolve(__dirname, "src/index.tsx");

// Same compile-time env replacement as the old tsup-preset-solid setup.
const defineProd = {
  "process.env.NODE_ENV": '"production"',
  "process.env.PROD": '"true"',
  "process.env.DEV": '"false"',
  "process.env.SSR": '"false"',
  "import.meta.env.NODE_ENV": '"production"',
  "import.meta.env.PROD": '"true"',
  "import.meta.env.DEV": '"false"',
  "import.meta.env.SSR": '"false"',
};
const defineDev = {
  "process.env.NODE_ENV": '"development"',
  "process.env.PROD": '"false"',
  "process.env.DEV": '"true"',
  "process.env.SSR": '"false"',
  "import.meta.env.NODE_ENV": '"development"',
  "import.meta.env.PROD": '"false"',
  "import.meta.env.DEV": '"true"',
  "import.meta.env.SSR": '"false"',
};

// Keeps JSX untransformed for the `solid` export condition outputs
// (dist/index.jsx, dist/dev.jsx), so the consumer's Solid plugin compiles it.
const jsxPreserve = {
  name: "jsx-preserve",
  options(options: { transform?: Record<string, unknown> }) {
    options.transform = { ...options.transform, jsx: "preserve" };
    return options;
  },
};

// Coverage-only `/* istanbul ignore ... */` comments must not leak into the
// published bundles (sourcemaps, if any, are exempt).
const stripIstanbulComments = {
  name: "strip-istanbul-comments",
  renderChunk(code: string) {
    return code.replace(/\/\*[\s\S]*?\*\//g, (comment) =>
      comment.includes("istanbul") ? "" : comment,
    );
  },
};

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["dist/**", "coverage/**", "docs/**", "demo/public/**"],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    // `demo/` is its own workspace package with its own tsconfig; it is
    // type-checked via `tsc -p demo/tsconfig.json` (see the lint:types script).
    ignorePatterns: ["dist/**", "coverage/**", "docs/**", "demo/**", "test/**"],
    options: { typeAware: true, typeCheck: true },
  },
  plugins: [solid()],
  resolve: {
    conditions: ["development", "browser"],
    alias: {
      "~": resolve(__dirname, "src"),
      "@": resolve(__dirname),
    },
  },
  publicDir: resolve(__dirname, "demo/public"),
  test: {
    coverage: {
      provider: "istanbul",
      reporter: ["html", "text", "lcov"],
      enabled: true,
      include: ["src/**/*.{ts,tsx}"],
    },
    browser: {
      provider: playwright(),
      enabled: true,
      headless: true,
      instances: [{ browser: "chromium" }],
    },
  },
  pack: [
    {
      // dist/index.js + dist/index.d.ts — production ESM, JSX compiled by Solid
      entry: { index: entry },
      format: "esm",
      platform: "browser",
      target: "esnext",
      define: defineProd,
      dts: true,
      plugins: [solidPack(), stripIstanbulComments],
    },
    {
      // dist/dev.js — development ESM, JSX compiled by Solid
      entry: { dev: entry },
      format: "esm",
      platform: "browser",
      target: "esnext",
      define: defineDev,
      dts: false,
      clean: false,
      plugins: [solidPack(), stripIstanbulComments],
    },
    {
      // dist/index.jsx — production ESM with JSX preserved (`solid` condition)
      entry: { index: entry },
      format: "esm",
      platform: "browser",
      target: "esnext",
      define: defineProd,
      dts: false,
      clean: false,
      plugins: [jsxPreserve, stripIstanbulComments],
      outExtensions: () => ({ js: ".jsx" }),
    },
    {
      // dist/dev.jsx — development ESM with JSX preserved (`solid` condition)
      entry: { dev: entry },
      format: "esm",
      platform: "browser",
      target: "esnext",
      define: defineDev,
      dts: false,
      clean: false,
      plugins: [jsxPreserve, stripIstanbulComments],
      outExtensions: () => ({ js: ".jsx" }),
    },
  ],
});
