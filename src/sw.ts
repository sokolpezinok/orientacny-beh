/// <reference lib="webworker" />
/* global ServiceWorkerGlobalScope, WindowClient */
// Service worker of the web build (PWA): precached app shell + Firebase web push.

import { initializeApp } from "firebase/app";
import { getMessaging, onBackgroundMessage } from "firebase/messaging/sw";
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: any };

// ------------------------------------------------------------------ app shell

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
// client-side routes (/tabs/...) are served by index.html; /navod (static manual) and the
// /members redirect go to the server
registerRoute(new NavigationRoute(createHandlerBoundToURL("/index.html"), { denylist: [/^\/navod/, /^\/members/] }));

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// ------------------------------------------------------------------ push

// same events as the native app (src/utils/notify.ts NotifyEvents)
const EVENT_RACE = "1";

// Registered before Firebase messaging so it handles the click first: open the race
// in an existing window (or a new one) instead of Firebase's default behaviour.
self.addEventListener("notificationclick", (event) => {
  const notification = event.notification;
  const data = notification.data?.FCM_MSG?.data ?? notification.data ?? {};
  const url = data.event === EVENT_RACE && data.value ? `/tabs/races/${encodeURIComponent(data.value)}` : "/";

  notification.close();
  event.stopImmediatePropagation();
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        if ("focus" in client) {
          await client.focus();
          await (client as WindowClient).navigate(url).catch(() => client.postMessage({ type: "navigate", url }));
          return;
        }
      }
      await self.clients.openWindow(url);
    })()
  );
});

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

if (config.apiKey && config.projectId && config.messagingSenderId && config.appId) {
  const messaging = getMessaging(initializeApp(config));

  // Messages with a `notification` part (what members API sends) are shown by Firebase
  // itself while the app is in the background; data-only messages are shown here.
  onBackgroundMessage(messaging, (payload) => {
    if (payload.notification) return;
    const title = payload.data?.title;
    if (!title) return;
    self.registration.showNotification(title, { body: payload.data?.body, icon: "/pwa/icon-192.png", data: payload.data });
  });
}
