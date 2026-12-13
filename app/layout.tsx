import type { Metadata, Viewport } from "next";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/barlow-condensed/900-italic.css";
import "./globals.css";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: "VICE CITY — The GTA VI Resource Hub",
  description:
    "Your gateway to Vice City. Discover Windows tools, clear installation guides and security-first resources in an independent GTA VI-inspired download hub.",
  applicationName: "VICE CITY",
  keywords: [
    "Vice City",
    "GTA VI",
    "resource hub",
    "VODKA Launcher",
    "qBittorrent",
    "Windows",
    "installation guide",
    "SHA-256",
  ],
  manifest: "/manifest.webmanifest",
  alternates: { canonical: "/" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "VICE CITY",
  },
  icons: { icon: "/icons/icon.svg", apple: "/icons/icon-192.png" },
  openGraph: {
    title: "VICE CITY — Your next chapter starts here.",
    description:
      "Essential tools. Clear instructions. Security first. An independent GTA VI-inspired resource hub.",
    type: "website",
    locale: "en_GB",
    siteName: "VICE CITY",
    images: [
      {
        url: "/images/vice-city-hero.webp",
        width: 1376,
        height: 768,
        alt: "Original Vice City-inspired sunset and neon palm-lined boulevard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VICE CITY — The GTA VI Resource Hub",
    description: "Essential tools. Clear instructions. Security first.",
    images: ["/images/vice-city-hero.webp"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090a12",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
