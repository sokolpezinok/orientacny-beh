import { FirebaseMessaging } from "@capacitor-firebase/messaging";
import { Capacitor } from "@capacitor/core";
import { LocalNotifications, LocalNotificationSchema } from "@capacitor/local-notifications";
import i18next from "i18next";
import { getClub } from ".";
import { SystemApi } from "./api";
import { isIosBrowserTab, isWebPushConfigured, isWebPushTestMode, webPushVapidKey } from "./firebase";
import { Storage } from "./storage";

export class Notifications {
  static requestPermissions = async () => {
    let status = await FirebaseMessaging.checkPermissions();

    if (status.receive === "prompt") {
      status = await FirebaseMessaging.requestPermissions();
    }

    if (status.receive !== "granted") {
      throw i18next.t("notify.deniedByUser");
    }
  };

  // returns the registration token
  static register = async ({ applyDefaults = false }: { applyDefaults?: boolean } = {}): Promise<string | undefined> => {
    if (!Capacitor.isNativePlatform()) {
      return this.registerWeb(applyDefaults);
    }

    await this.requestPermissions();

    const { token } = await FirebaseMessaging.getToken();
    await FirebaseMessaging.subscribeToTopic({ topic: getClub().clubname });
    await SystemApi.fcm_token_update(token, applyDefaults);
    Storage.updateStorage((s) => {
      s.preferences.activeNotify = true;
    });
  };

  static unregister = async () => {
    if (!Capacitor.isNativePlatform()) {
      return this.unregisterWeb();
    }

    await FirebaseMessaging.unsubscribeFromTopic({ topic: getClub().clubname });
    await SystemApi.fcm_token_delete();
    Storage.updateStorage((s) => {
      s.preferences.activeNotify = false;
    });
  };

  static destroy = async () => {
    if (!Capacitor.isNativePlatform()) {
      if (isWebPushConfigured && Storage.getStorage().preferences.activeNotify) {
        await FirebaseMessaging.deleteToken();
      }
      return;
    }

    await FirebaseMessaging.deleteToken();
  };

  // Web (browser / installed PWA). Notification permission must be requested directly in the
  // tap handler on iOS, see Notify.tsx; here it is only checked.
  static registerWeb = async (applyDefaults = false) => {
    if (!isWebPushConfigured) {
      throw i18next.t("notify.webNotConfigured");
    }

    const { isSupported } = await FirebaseMessaging.isSupported();
    if (!isSupported) {
      throw isIosBrowserTab() ? i18next.t("notify.webInstallFirst") : i18next.t("notify.webNotSupported");
    }

    if (Notification.permission !== "granted") {
      await this.requestPermissions();
    }

    const { token } = await FirebaseMessaging.getToken({
      vapidKey: webPushVapidKey,
      serviceWorkerRegistration: await navigator.serviceWorker.ready,
    });

    // club-wide (topic) notifications need the API to subscribe web tokens, see README
    if (!isWebPushTestMode) {
      await SystemApi.fcm_token_update(token, applyDefaults);
    }

    Storage.updateStorage((s) => {
      s.preferences.activeNotify = true;
    });

    return token;
  };

  static unregisterWeb = async () => {
    if (isWebPushConfigured) {
      await FirebaseMessaging.deleteToken().catch((error) => console.warn(error));
      if (!isWebPushTestMode) {
        await SystemApi.fcm_token_delete();
      }
    }

    Storage.updateStorage((s) => {
      s.preferences.activeNotify = false;
    });
  };

  // shows a notification while the app is open; iOS / Android browsers allow only
  // service worker notifications there, not `new Notification()`
  static notifyWeb = async (title: string, body: string, data?: Record<string, string>) => {
    const registration = await navigator.serviceWorker.ready;
    await registration.showNotification(title, { body, data, icon: "/pwa/icon-192.png" });
  };

  static notify = (options: Omit<LocalNotificationSchema, "id">) =>
    LocalNotifications.schedule({
      notifications: [
        {
          // 32-bit int, the value should be between -2147483648 and 2147483647 inclusive
          id: Math.floor(Math.random() * 4294967295) - 2147483648,
          ...options,
        },
      ],
    });
}

export class NotifyEvents {
  static BASIC = "0";
  static RACE = "1";
}
