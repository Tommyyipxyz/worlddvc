import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://my-dvc-world.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "MY DVC WORLD — 224 Members, One Globe",
  description:
    "The Dollar Vibe Club world map. 224 vibe coders and students across 24 countries — spin the globe, find a member, walk their city in Street View.",
  openGraph: {
    title: "MY DVC WORLD",
    description: "224 members · 24 countries · one spinning globe.",
    url: SITE_URL,
    siteName: "MY DVC WORLD",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "MY DVC WORLD" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MY DVC WORLD",
    description: "224 members · 24 countries · one spinning globe.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-full bg-space text-ice antialiased">{children}</body>
    </html>
  );
}
