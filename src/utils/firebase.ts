import { getApps, initializeApp } from "firebase/app";

// Firebase web configuration for push notifications in the browser / installed PWA.
// Set at build time (VITE_FIREBASE_*), e.g. as build args of the web Docker image.
// The native apps use google-services.json instead.
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const webPushVapidKey: string | undefined = import.meta.env.VITE_FIREBASE_VAPID_KEY;

export const isWebPushConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.messagingSenderId && firebaseConfig.appId && webPushVapidKey
);

// members API sends push with the "orientacny-beh" project; tokens of any other (test) project
// would only produce errors there, so they are shown to the user instead of being uploaded
export const isWebPushTestMode = isWebPushConfigured && firebaseConfig.projectId !== "orientacny-beh";

export const initFirebaseWeb = () => {
  if (isWebPushConfigured && getApps().length === 0) {
    initializeApp(firebaseConfig);
  }
};

// iPhone / iPad Safari supports web push only for apps added to the home screen
export const isIosBrowserTab = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) &&
  !(navigator as any).standalone &&
  !window.matchMedia("(display-mode: standalone)").matches;
