// Default language until the user picks one (Settings / login page):
// VITE_DEFAULT_LOCALE of the build (e.g. "cs" for ZBM's web build), otherwise Czech on Czech devices, else Slovak
const supported = ["sk", "cs"];
const configured = import.meta.env.VITE_DEFAULT_LOCALE;

export const defaultLocale =
  configured && supported.includes(configured)
    ? configured
    : typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("cs")
      ? "cs"
      : "sk";
