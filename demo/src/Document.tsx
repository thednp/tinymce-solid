import type { ParentProps } from "solid-js";
import { HydrationScript } from "@solidjs/web";

export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <title>TinyMCE Component for SolidJS</title>
        <meta name="description" content="TinyMCE Component built for SolidJS" />
        <meta name="keywords" content="solid,solid-component,tinymce,editor" />
        <meta property="og:url" content="https://thednp.github.io/tinymce-solid" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="TinyMCE SolidJS Component" />
        <meta property="og:description" content="TinyMCE Component built for SolidJS" />
        <meta property="og:image" content="https://thednp.github.io/tinymce-solid/og-banner.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="thednp.github.io" />
        <meta property="twitter:url" content="https://thednp.github.io/tinymce-solid/" />
        <meta name="twitter:title" content="TinyMCE Component for SolidJS" />
        <meta name="twitter:description" content="TinyMCE Component built for SolidJS" />
        <meta name="twitter:image" content="https://thednp.github.io/tinymce-solid/og-banner.png" />
        <link id="favicon" rel="shortcut icon" href="./favicon.ico" />

        <HydrationScript />
      </head>
      <body class="antialiased min-h-full">{props.children}</body>
    </html>
  );
}
