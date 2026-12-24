export const APP_VERSION = "6.0.0";
export type ThemeMode = "dark" | "light";
export function appVersionText(lang: "en" | "fa", version = APP_VERSION): string {
  const parts = version.split(".");
  if (lang === "fa") {
    const faDigits = "۰۱۲۳۴۵۶۷۸۹";
    return parts.map((part) => part.replace(/\d/g, (digit) => faDigits[Number(digit)])).join("٫");
  }
  return version;
}
