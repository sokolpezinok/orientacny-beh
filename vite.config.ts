import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { UserConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import capacitorConfig from "./capacitor.config.json";

// VITE_APP_NAME renames the web build (e.g. "Přihlášky OB" for ZBM); native apps keep appName
const appName = process.env.VITE_APP_NAME || capacitorConfig.appName;
process.env.VITE_APP_TITLE = appName;
process.env.VITE_APP_VERSION ??= "0.0.0";

// web build as an installable PWA (VITE_PWA=1, see Dockerfile.web); the native builds skip it
const pwa = process.env.VITE_PWA === "1";

// https://vite.dev/config/
const config: UserConfig = {
  plugins: [
    react(),
    tailwindcss(),
    pwa &&
      VitePWA({
        strategies: "injectManifest",
        srcDir: "src",
        filename: "sw.ts",
        // registered manually in main.tsx
        injectRegister: false,
        manifest: {
          name: appName,
          short_name: appName,
          description: "Prihlasovanie na preteky (members)",
          lang: "sk",
          start_url: "/",
          scope: "/",
          display: "standalone",
          background_color: "#ffffff",
          theme_color: "#f76d22",
          icons: [
            { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png" },
            { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          ],
        },
        injectManifest: {
          // the main bundle is ~1.2 MB
          maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          rollupFormat: "iife",
        },
      }),
  ],
  optimizeDeps: {
    include: ["@ionic/react", "@ionic/react-router", "@ionic/core"],
  },
  resolve: {
    alias: {
      "@": `${import.meta.dirname}/src`,
    },
  },
  base: "/",
  build: {
    // Some Android devices still ship an outdated, non-updated system
    // WebView (e.g. Chromium 83 on Android 11), which predates ES2021
    // logical assignment operators (??=, ||=, &&=). Target an older
    // baseline so the bundle doesn't hard-crash with a SyntaxError there.
    target: "es2020",
  },
};

export default config;
