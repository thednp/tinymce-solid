import { Show } from "solid-js";
import { ColorModeProvider, ColorModeScript } from "@kobalte/core/color-mode";
import { Separator } from "./components/ui/separator";
import Header from "./components/Header";
import Footer from "./components/Footer";
import SolidEditor from "./components/SolidEditor";
import { useState, useView } from "./store";
import "./app.css";

export default function App() {
  const [view] = useView();
  const [content] = useState();
  return (
    <>
      <ColorModeScript />
      <ColorModeProvider>
        <Header />
        <Separator class="mb-5" />
        <div class="container mx-auto py-5 my-5">
          <Show when={view() === "home"}>
            <div innerHTML={content()} />
          </Show>
          <Show when={view() === "edit"}>
            <h2>Editor demo</h2>
            <SolidEditor />
          </Show>
        </div>
        <Separator class="my-5" />
        <Footer />
      </ColorModeProvider>
    </>
  );
}
