import { render } from "preact";
import { App } from "./App";
import "./styles/app.css";

const root = document.getElementById("app");
if (root) {
  render(<App />, root);
}

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => {
      // Non-fatal in environments that restrict service workers.
    });
  });
}
