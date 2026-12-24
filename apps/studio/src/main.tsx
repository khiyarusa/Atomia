import React from "react";
import ReactDOM from "react-dom/client";
import "@atomia/ui/tokens.css";
import "./styles.css";
import "./styles-v6.css";
import { App } from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Offline-capable web build: register the shell service worker in production browsers (not in desktop Tauri).
if (import.meta.env.PROD && typeof navigator !== "undefined" && "serviceWorker" in navigator && !("__TAURI_INTERNALS__" in window)) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => { /* registration is optional */ });
  });
}
