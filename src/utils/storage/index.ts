import { Capacitor } from "@capacitor/core";
import { SecureStoragePlugin } from "capacitor-secure-storage-plugin";
import { defaultLocale } from "@/i18n/defaultLocale";
import { Store } from "pullstate";
import type { Club } from "../api";
import { StorageStore } from "./wrapper";

// Web build: the plugin's web implementation stores btoa(value), and btoa() throws on
// non-Latin-1 characters (e.g. the club name "SK Brno - Žabovřesky"), so after login nothing
// was saved and closing the app logged the user out. Same key and base64 format, but UTF-8 safe;
// values saved by the plugin before (ASCII only) still read correctly.
const WEB_KEY = "cap_sec_default";

const toBase64 = (value: string) => {
  let binary = "";
  new TextEncoder().encode(value).forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary);
};

const fromBase64 = (value: string) => new TextDecoder().decode(Uint8Array.from(atob(value), (char) => char.charCodeAt(0)));

type StorageType = {
  isLoggedIn: boolean;
  preferences: {
    activeNotify: boolean;
    hasAcceptedTerms: boolean;
    locale: string;
    // the user picked the language; until then the default language is used
    localeChosen?: boolean;
  };

  accessToken: string | null;
  userId: number | null;
  device: string | null;

  club?: Club;
};

export const Storage = new StorageStore<StorageType>(
  {
    isLoggedIn: false,

    // user preferences
    preferences: {
      activeNotify: false,
      hasAcceptedTerms: false,
      locale: defaultLocale,
    },

    // access token
    accessToken: null,

    userId: null,
    device: null,

    // club info data
    club: undefined,
  },
  {
    set: async (value) => {
      if (!Capacitor.isNativePlatform()) {
        localStorage.setItem(WEB_KEY, toBase64(value));
        return;
      }

      await SecureStoragePlugin.set({
        key: "default",
        value,
      });
    },
    get: async () => {
      if (!Capacitor.isNativePlatform()) {
        const stored = localStorage.getItem(WEB_KEY);
        return stored === null ? null : fromBase64(stored);
      }

      const { value } = await SecureStoragePlugin.get({ key: "default" });
      return value;
    },
  }
);

type SessionType = {
  policies: {
    adm: boolean;
    adm_small: boolean;
    news: boolean;
    regs: boolean;
    fin: boolean;
    mng_small: boolean;
    mng_big: boolean;
  };

  managingIds: number[];
};

export const Session = new Store<SessionType>({
  // user permissions
  policies: {
    adm: false,
    adm_small: false,
    news: false,
    regs: false,
    fin: false,
    mng_small: false,
    mng_big: false,
  },

  managingIds: [],
});
