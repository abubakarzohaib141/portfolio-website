import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "@fontsource/dm-serif-display/400-italic.css";
import "./site.css";

const geist = Geist({ subsets: ["latin"], display: "swap" });

const title = "Abu BAKAR — AI Engineer & Educator";
const description =
  "Abu BAKAR builds AI agents and automation tools, including BakarFlow and ABZ Agent SDK, and teaches developers at Saylani.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "Abu BAKAR" },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: "@abubakar_1415",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fd" },
    { media: "(prefers-color-scheme: dark)", color: "#090d19" },
  ],
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.className} suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/hero-profile-standing.webp" />
      </head>
      <body>{children}</body>
    </html>
  );
}
