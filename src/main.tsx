import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import AppShell from "./components/AppShell";
import { initFirebaseWeb } from "./utils/firebase";

import "./styles/global.css";

initFirebaseWeb();

// installable web app (PWA): offline app shell + background push, web build only
if (import.meta.env.VITE_PWA === "1" && "serviceWorker" in navigator) {
  // a new version takes over (skipWaiting in sw.ts): reload once so the new app shell is used,
  // otherwise the page keeps running the previously cached version until the next start
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !reloading) {
      reloading = true;
      window.location.reload();
    }
  });

  navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error) => console.warn("service worker", error));
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppShell />
  </StrictMode>
);
