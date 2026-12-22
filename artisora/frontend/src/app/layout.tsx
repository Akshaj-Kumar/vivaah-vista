import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

export const metadata: Metadata = {
  title: {
    default: "ARTISORA — The World of Handmade | Global Luxury Handicraft Marketplace",
    template: "%s | ARTISORA — The World of Handmade",
  },
  description:
    "Discover museum-grade handmade ceramics, textiles, woodwork, brassware, jewellery, and heritage crafts directly from verified master artisans across 20+ countries.",
  keywords: [
    "handmade marketplace",
    "global handicrafts",
    "artisan pottery",
    "handwoven rugs",
    "luxury craft",
    "ARTISORA",
  ],
  openGraph: {
    title: "ARTISORA — The World of Handmade",
    description: "Explore unique handcrafted treasures from talented artisans across the world.",
    type: "website",
    siteName: "ARTISORA",
  },
  twitter: {
    card: "summary_large_image",
    title: "ARTISORA — The World of Handmade",
    description: "Premium global multi-vendor handicraft marketplace.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = cookieStore.get("artisora_locale")?.value || "en";
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#FAF7F2] text-[#1F1B18] antialiased selection:bg-[#7A5230] selection:text-[#FAF7F2]">
        <AppProviders initialLocale={locale}>{children}</AppProviders>
      </body>
    </html>
  );
}
