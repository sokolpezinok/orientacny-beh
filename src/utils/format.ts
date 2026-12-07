import i18next from "i18next";

// The API returns MySQL datetimes ("2026-12-04 10:12:33"). Safari (iPhone) can't parse
// the space-separated form and returns Invalid Date (shown as NaN), so use ISO "T".
export const toDate = (value: string | number) =>
  new Date(typeof value === "string" ? value.replace(/^(\d{4}-\d{2}-\d{2}) (\d)/, "$1T$2") : value);

// API returns "0000-00-00 00:00:00" for dates that were never set
const isValid = (date: Date) => !isNaN(date.getTime()) && date.getFullYear() > 0;

export const formatDate = (value: string | number) => {
  const convert = toDate(value);

  if (!isValid(convert)) {
    return "–";
  }

  let result = `${convert.getDate()}. ${convert.getMonth() + 1}.`;

  if (convert.getFullYear() !== new Date().getFullYear()) {
    result += " " + convert.getFullYear();
  }

  return result;
};

export const formatTime = (value: string | number) => {
  const convert = toDate(value);

  return `${(convert.getHours() + "").padStart(2, "0")}:${(convert.getMinutes() + "").padStart(2, "0")}:${(convert.getSeconds() + "").padStart(2, "0")}`;
};

export const formatDatetime = (value: string | number) => {
  if (!isValid(toDate(value))) {
    return "–";
  }

  return formatDate(value) + " " + formatTime(value);
};

export const lazyDate = (value: string | number) => {
  const date = toDate(value);

  const remainingDays = Math.ceil((+date - Date.now()) / 86400000);
  const possibleWeekday = date.toLocaleDateString(i18next.language === "cs" ? "cs-CZ" : "sk-SK", { weekday: "long" });

  let weekday;

  switch (true) {
    case remainingDays === -1:
      weekday = i18next.t("week.yesterday");
      break;
    case remainingDays === 0:
      weekday = i18next.t("week.today");
      break;
    case remainingDays === 1:
      weekday = i18next.t("week.tomorrow");
      break;
    case -7 < remainingDays && remainingDays < 0:
      weekday = i18next.t("week.last", { dayName: possibleWeekday });
      break;
    case 0 < remainingDays && remainingDays < 7:
      weekday = possibleWeekday;
      break;
  }

  let result = formatDate(value);

  if (weekday) {
    result += ` (${weekday})`;
  }

  return result;
};

export const lazyDates = (values: string[]) => {
  if (values.length === 1) {
    return lazyDate(values[0]);
  }

  return values.sort().map(lazyDate).join(" → ");
};

// This is not to prevent XSS attacks, React actually prevents XSS.
// This is only for visual purposes, because server allows HTML styling and React does not.
export const stripTags = (value: string) => value && value.replace(/<\/?[^>]+(>|$)/g, "");
