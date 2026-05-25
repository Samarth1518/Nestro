import type { Metadata } from "next";
import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import "./globals.css";

import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { HeaderSpacer } from "@/components/header-spacer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Display serif — Fraunces (variable weight, opsz, soft)
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Nestro — Trusted stays for students, interns & young professionals",
    template: "%s · Nestro",
  },
  description:
    "Broker-free PGs, shared rooms, and temporary stays for students, interns, freshers, and young professionals relocating to a new city.",
  openGraph: {
    title: "Nestro — Trusted stays for modern relocations",
    description:
      "Verified owners, honest pricing, and filters built for students, interns & young professionals.",
    url: SITE_URL,
    siteName: "Nestro",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nestro — Trusted stays for modern relocations",
    description:
      "Broker-free PGs, shared rooms, and temporary stays for students & young professionals.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable}`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <SiteHeader />
          <main className="flex-1 relative z-0">
            <HeaderSpacer />
            {children}
          </main>
          <footer className="border-t bg-background py-10">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:flex-row">
              <p className="tracked-md uppercase">© {new Date().getFullYear()} Nestro</p>
              <p>Built for modern relocations.</p>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
