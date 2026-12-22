import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";

export const SUPPORTED_LOCALES = ["en", "hi", "es", "fr", "de", "ar", "ja", "zh", "pt"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get("artisora_locale")?.value || "en";
  const locale: SupportedLocale = (SUPPORTED_LOCALES as readonly string[]).includes(rawLocale)
    ? (rawLocale as SupportedLocale)
    : "en";

  const messages = (await import(`./messages/${locale}.json`)).default;
  return {
    locale,
    messages,
  };
});
