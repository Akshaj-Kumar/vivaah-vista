import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/shop",
    "/categories",
    "/artisans",
    "/countries",
    "/about",
    "/contact",
    "/faq",
    "/blog",
    "/privacy-policy",
    "/terms",
    "/shipping-policy",
    "/return-policy",
    "/track-order",
    "/seller/register",
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/shop" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
