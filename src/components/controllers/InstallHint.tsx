import { Capacitor } from "@capacitor/core";
import { IonButton, IonIcon } from "@ionic/react";
import { close, shareOutline } from "ionicons/icons";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

// Web build only: browsers install a PWA only on the user's request. Android Chrome / desktop
// offer a prompt we can trigger (beforeinstallprompt); iPhone Safari has no prompt at all, the
// user must use Share -> Add to Home Screen, so we explain it.

const DISMISS_KEY = "installHintDismissed";

const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const readDismissed = () => {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
};

const InstallHint = () => {
  const { t } = useTranslation();
  const [installEvent, setInstallEvent] = useState<any>(null);
  const [dismissed, setDismissed] = useState(readDismissed);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (Capacitor.isNativePlatform() || import.meta.env.VITE_PWA !== "1" || isStandalone() || dismissed) return null;
  if (!installEvent && !isIos()) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // private mode: hide for this visit only
    }
  };

  const install = async () => {
    installEvent.prompt();
    await installEvent.userChoice.catch(() => null);
    setInstallEvent(null);
  };

  return (
    <div className="bg-primary-container text-on-primary-container fixed inset-x-0 bottom-0 z-[100000] flex items-center gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg">
      <div className="flex-1">
        {installEvent ? (
          <p>{t("install.prompt")}</p>
        ) : (
          <p>
            {t("install.iosBefore")} <IonIcon icon={shareOutline} className="align-text-bottom text-xl" /> {t("install.iosAfter")}
          </p>
        )}
        <a href="/navod/" target="_blank" className="underline">
          {t("install.guide")}
        </a>
      </div>
      {installEvent && <IonButton onClick={install}>{t("install.install")}</IonButton>}
      <IonButton fill="clear" onClick={dismiss} aria-label={t("install.dismiss")}>
        <IonIcon slot="icon-only" icon={close} />
      </IonButton>
    </div>
  );
};

export default InstallHint;
