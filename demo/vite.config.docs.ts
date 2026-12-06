import { defineConfig } from "vite-plus";
import solidPlugin from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import compression from "vite-plugin-compression2";
import path from "node:path";

export default defineConfig({
  base: "./",
  plugins: [
    tailwindcss(),
    compression({ include: /\.(html|xml|css|json|js|mjs|svg|woff|woff2)$/ }),
    // client start mode: prerenders index.html into dist/client (start mode
    // hardcodes that outDir, so build:docs copies it into docs/ afterwards)
    solidPlugin({ start: true }),
    {
      name: "Replace env variables",
      transform(code, id) {
        if (id.includes("node_modules")) {
          return code;
        }
        return code
          .replace(/process\.env\.SSR/g, "false")
          .replace(/process\.env\.DEV/g, "true")
          .replace(/process\.env\.PROD/g, "false")
          .replace(/process\.env\.NODE_ENV/g, '"development"')
          .replace(/import\.meta\.env\.SSR/g, "false")
          .replace(/import\.meta\.env\.DEV/g, "true")
          .replace(/import\.meta\.env\.PROD/g, "false")
          .replace(/import\.meta\.env\.NODE_ENV/g, '"development"');
      },
    },
  ],
  server: {
    port: 3000,
  },
  build: {
    target: "esnext",
    outDir: "../docs",
    emptyOutDir: true,
  },
  resolve: {
    alias: [
      // Solid 2 moved the web runtime out of `solid-js`; some dependencies
      // (e.g. @solid-primitives) still import `solid-js/web`.
      { find: /^solid-js\/web$/, replacement: "@solidjs/web" },
      { find: "~", replacement: path.resolve(__dirname, "..", "src") },
      { find: "@", replacement: path.resolve(__dirname) },
    ],
  },
});
