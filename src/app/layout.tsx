import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { DashboardProvider } from "@/components/DashboardProvider";
import { InfoPopoverHost } from "@/components/InfoPopover";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BYU Women's Basketball 2026–27 Video Analytics",
  description: "Film-reconciled video analytics for BYU Women's Basketball, 2026-27. Fourteen video-charted games, Nov 3 – Dec 30, 2026.",
  openGraph: {
    title: "BYU Women's Basketball 2026–27 Video Analytics",
    description: "14/14 video-charted games, Nov 3 – Dec 30, 2026. Score- and minutes-reconciled BYU WBB analytics.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "BYU Women's Basketball 2026–27 Video Analytics",
    description: "14/14 video-charted games, Nov 3 – Dec 30, 2026. Score- and minutes-reconciled BYU WBB analytics.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Suspense fallback={<div className="p-8 text-slate-500">Loading platform…</div>}>
          <DashboardProvider>
            <InfoPopoverHost />
            <AppShell>{children}</AppShell>
          </DashboardProvider>
        </Suspense>
      </body>
    </html>
  );
}
