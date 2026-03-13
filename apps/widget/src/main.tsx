import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app.js";
import { bootstrapWidget } from "./embed/bootstrap.js";
import "./styles.css";

const mountElement = document.getElementById("app");

declare global {
  interface Window {
    ChatWidgetMvp?: {
      bootstrap: typeof bootstrapWidget;
    };
  }
}

window.ChatWidgetMvp = {
  bootstrap: bootstrapWidget,
};

if (!mountElement) {
  throw new Error("Missing #app mount element");
}

createRoot(mountElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
