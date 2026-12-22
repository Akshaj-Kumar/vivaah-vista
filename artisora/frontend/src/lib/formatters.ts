export const CURRENCY_META: Record<string, { symbol: string; name: string; decimals: number }> = {
  USD: { symbol: "$", name: "US Dollar", decimals: 2 },
  INR: { symbol: "₹", name: "Indian Rupee", decimals: 2 },
  GBP: { symbol: "£", name: "British Pound", decimals: 2 },
  EUR: { symbol: "€", name: "Euro", decimals: 2 },
  JPY: { symbol: "¥", name: "Japanese Yen", decimals: 0 },
  AED: { symbol: "د.إ", name: "UAE Dirham", decimals: 2 },
  CAD: { symbol: "CA$", name: "Canadian Dollar", decimals: 2 },
  AUD: { symbol: "A$", name: "Australian Dollar", decimals: 2 },
  SGD: { symbol: "S$", name: "Singapore Dollar", decimals: 2 },
  SAR: { symbol: "ر.س", name: "Saudi Riyal", decimals: 2 },
  MXN: { symbol: "MX$", name: "Mexican Peso", decimals: 2 },
  TRY: { symbol: "₺", name: "Turkish Lira", decimals: 2 },
  MAD: { symbol: "MAD", name: "Moroccan Dirham", decimals: 2 },
  IDR: { symbol: "Rp", name: "Indonesian Rupiah", decimals: 0 },
  THB: { symbol: "฿", name: "Thai Baht", decimals: 2 },
  NPR: { symbol: "रू", name: "Nepalese Rupee", decimals: 2 },
  VND: { symbol: "₫", name: "Vietnamese Dong", decimals: 0 },
  CNY: { symbol: "¥", name: "Chinese Yuan", decimals: 2 },
  BRL: { symbol: "R$", name: "Brazilian Real", decimals: 2 },
};

export const LANGUAGE_OPTIONS = [
  { code: "en", label: "English", native: "English", dir: "ltr" },
  { code: "hi", label: "Hindi", native: "हिन्दी", dir: "ltr" },
  { code: "es", label: "Spanish", native: "Español", dir: "ltr" },
  { code: "fr", label: "French", native: "Français", dir: "ltr" },
  { code: "de", label: "German", native: "Deutsch", dir: "ltr" },
  { code: "ar", label: "Arabic", native: "العربية", dir: "rtl" },
  { code: "ja", label: "Japanese", native: "日本語", dir: "ltr" },
  { code: "zh", label: "Chinese", native: "中文", dir: "ltr" },
  { code: "pt", label: "Portuguese", native: "Português", dir: "ltr" },
] as const;

export function formatMoney(amount: number, currencyCode = "USD", locale = "en"): string {
  const code = (currencyCode || "USD").toUpperCase();
  const meta = CURRENCY_META[code];
  try {
    return new Intl.NumberFormat(locale === "en" ? "en-US" : locale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: meta ? meta.decimals : 2,
      maximumFractionDigits: meta ? meta.decimals : 2,
    }).format(amount);
  } catch {
    const sym = meta?.symbol || code;
    return `${sym} ${amount.toLocaleString()}`;
  }
}

export function formatLocalDate(dateInput: string | Date, locale = "en"): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(dateInput));
  } catch {
    return String(dateInput);
  }
}
