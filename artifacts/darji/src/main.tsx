import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "@uppy/core/css/style.min.css";
import "@uppy/dashboard/css/style.min.css";

createRoot(document.getElementById("root")!).render(<App />);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    const scope = import.meta.env.BASE_URL;
    navigator.serviceWorker.register(swUrl, { scope }).catch(() => {});
  });
}
