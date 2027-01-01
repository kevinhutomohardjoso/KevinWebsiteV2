import { Suspense } from "react";
import type { Metadata } from "next";
import Script from "next/script";
import { Instrument_Sans, Jost, Source_Code_Pro } from "next/font/google";
import { ThemeLangProvider } from "@/components/effects/ThemeLangContext";
import { TrafficTracker } from "@/components/effects/TrafficTracker";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  title: "kevinhardjoso portfolio",
  description:
    "Portofolio Kevin Hutomo Hardjoso — Freelancer Administrasi, Data & Operasional.",
  icons: {
    icon: "/assets/kevin-logo.png",
    shortcut: "/assets/kevin-logo.png",
    apple: "/assets/kevin-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${jost.variable} ${instrumentSans.variable} ${sourceCodePro.variable} scroll-smooth antialiased`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-on-background font-body selection:bg-primary selection:text-on-primary">
        <ThemeLangProvider>
          <Suspense fallback={null}>
            <TrafficTracker />
          </Suspense>
          {children}
        </ThemeLangProvider>
        {process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN ? (
          <Script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({
              token: process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN,
            })}
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
