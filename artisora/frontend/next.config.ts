import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "http", hostname: "localhost" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],
  serverExternalPackages: [
    "mongoose",
    "express",
    "pdfkit",
    "bcryptjs",
    "multer",
    "nodemailer",
    "razorpay",
    "stripe",
    "helmet",
    "cors",
    "morgan",
    "cookie-parser",
    "express-rate-limit",
    "cloudinary",
  ],
  outputFileTracingIncludes: {
    "/api/**": ["./server-dist/**/*"],
  },
};

export default withNextIntl(nextConfig);
