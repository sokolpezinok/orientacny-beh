import { Storage } from "@/utils/storage";
import i18next from "i18next";
import { useEffect } from "react";
import { initReactI18next, useTranslation } from "react-i18next";

import { defaultLocale } from "./defaultLocale";
import cs from "./resources/cs";
import sk from "./resources/sk";

export const locales = {
  sk: "Slovenčina",
  cs: "Čeština",
};

export { defaultLocale };

const resources = {
  sk: { translation: sk },
  cs: { translation: cs },
};

export const initTranslation = () => {
  i18next.use(initReactI18next).init({
    resources,

    defaultNS: "translation",
    ns: ["translation"],

    lng: defaultLocale,
    fallbackLng: defaultLocale,

    interpolation: {
      escapeValue: false,
    },
  });
};

// applies the stored language as soon as the storage is loaded (login page included) and follows changes
export const useLoadTranslation = (hydrated: boolean) => {
  const { i18n } = useTranslation();

  useEffect(() => {
    if (!hydrated) return;

    const { preferences } = Storage.getStorage();
    const locale = preferences.localeChosen && preferences.locale in locales ? preferences.locale : defaultLocale;

    if (preferences.locale !== locale) {
      Storage.updateStorage((s) => {
        s.preferences.locale = locale;
      });
    }
    i18n.changeLanguage(locale);

    return Storage.subscribeStorage(
      (s) => s.preferences.locale,
      (value) => {
        i18n.changeLanguage(value || defaultLocale);
      }
    );
  }, [i18n, hydrated]);
};

export const setLocale = (locale: string) =>
  Storage.updateStorage((s) => {
    s.preferences.locale = locale;
    s.preferences.localeChosen = true;
  });
