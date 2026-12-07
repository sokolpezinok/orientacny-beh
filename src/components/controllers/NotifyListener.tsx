import { FirebaseMessaging, NotificationActionPerformedEvent, NotificationReceivedEvent } from "@capacitor-firebase/messaging";
import { Capacitor } from "@capacitor/core";
import { ActionPerformed, LocalNotifications } from "@capacitor/local-notifications";
import { FC, useEffect } from "react";
import { useHistory } from "react-router-dom";

import { useModal } from "@/components/ui/Modals";
import { SystemApi } from "@/utils/api";
import { isWebPushConfigured } from "@/utils/firebase";
import { Notifications, NotifyEvents } from "@/utils/notify";
import i18next from "i18next";

const NotifyListener: FC = () => {
  // listens for push notifications

  const router = useHistory();
  const { backgroundActionFeedback } = useModal();

  const handleNotifyActionPerformed = backgroundActionFeedback(async (event: NotificationActionPerformedEvent | ActionPerformed) => {
    const data: { event?: NotifyEvents; value?: string } = (event?.notification as any)?.data || (event?.notification as any)?.extra;
    const type = data?.event ?? NotifyEvents.BASIC;
    const value = data?.value;

    if (type !== NotifyEvents.RACE) {
      return;
    }

    if (!value) {
      throw i18next.t("api.notify.formatError");
    }

    router.push(`/tabs/races/${value}`);
  }, i18next.t("api.notify.openError"));

  const handleNotifyReceived = backgroundActionFeedback(async (event: NotificationReceivedEvent) => {
    if (!Capacitor.isNativePlatform()) {
      await Notifications.notifyWeb(event.notification.title || "", event.notification.body || "", event.notification.data as any);
      return;
    }

    await Notifications.notify({
      title: event.notification.title || "",
      body: event.notification.body || "",
      largeBody: event.notification.body,
      extra: event.notification.data,
    });
  }, i18next.t("api.notify.receiveError"));

  const handleTokenReceived = backgroundActionFeedback(async (event) => {
    await SystemApi.fcm_token_update(event.token);
  }, i18next.t("api.notify.tokenUpdateError"));

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      FirebaseMessaging.addListener("notificationActionPerformed", handleNotifyActionPerformed);
      FirebaseMessaging.addListener("notificationReceived", handleNotifyReceived);
      FirebaseMessaging.addListener("tokenReceived", handleTokenReceived);
      LocalNotifications.addListener("localNotificationActionPerformed", handleNotifyActionPerformed);

      return () => {
        backgroundActionFeedback(async () => {
          await FirebaseMessaging.removeAllListeners();
          await LocalNotifications.removeAllListeners();
        }, i18next.t("api.notify.removeListenerError"))();
      };
    }

    // web: foreground messages arrive here, clicks are handled by the service worker (src/sw.ts),
    // which may also ask an open window to navigate
    if (isWebPushConfigured && "serviceWorker" in navigator) {
      FirebaseMessaging.addListener("notificationReceived", handleNotifyReceived);
      const onMessage = (event: MessageEvent) => {
        if (event.data?.type === "navigate" && typeof event.data.url === "string") router.push(event.data.url);
      };
      navigator.serviceWorker.addEventListener("message", onMessage);

      return () => {
        navigator.serviceWorker.removeEventListener("message", onMessage);
        FirebaseMessaging.removeAllListeners().catch((error) => console.warn(error));
      };
    }
  }, [backgroundActionFeedback, handleNotifyActionPerformed, handleNotifyReceived, handleTokenReceived, router]);
};
export default NotifyListener;
