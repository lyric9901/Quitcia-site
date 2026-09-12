import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import InstallPopup from '@/components/InstallPopup';
import MobileFullscreen from '@/components/MobileFullscreen';
import OfflineManager from "@/components/OfflineManager";

import { PostHogProvider } from "@/providers/PostHogProvider";
import PostHogPageView from "@/components/PostHogPageView";

import WelcomeSocialPopup from "@/components/WelcomeSocialPopup";

import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/providers/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Added Viewport configuration for PWA theme colors
export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://urge-relief.in"),
  title: {
    template: "%s | Urge Relief",
    default: "Urge Relief (Quitcia) - Science-Backed Urge Surfing & Habit Tracker",
  },
  description:
    "Overcome addictive urges, break toxic habit loops, and master self-control. Urge Relief combines scientifically-proven urge surfing audio therapy, precision streak tracking, emergency panic protocols, and daily dopamine challenges.",
  keywords: [
    "urge relief",
    "quitcia",
    "urge surfing",
    "habit tracker app",
    "addiction recovery",
    "impulse control",
    "mindfulness audio therapy",
    "clean streak counter",
    "stop bad habits",
    "dopamine detox",
    "mental health PWA",
  ],
  authors: [{ name: "Quitcia Team" }],
  creator: "Quitcia",
  publisher: "Quitcia",
  manifest: "/manifest.json",
  alternates: {
    canonical: "https://urge-relief.in",
  },
  verification: {
    google: "0XPrDPVrlqOU_umQNTDoeP-AUeNiwrhuZGAUl9Dvstg",
  },
  openGraph: {
    title: "Urge Relief - Break Free from Impulsive Loops",
    description:
      "Master your mind, overcome cravings, and track your daily clean streak with scientifically-backed audio therapy.",
    url: "https://urge-relief.in",
    siteName: "Urge Relief",
    images: [
      {
        url: "/icons/icon-512x512.png",
        width: 512,
        height: 512,
        alt: "Urge Relief App Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Urge Relief - Overcome Urges & Build Discipline",
    description: "Break negative habit loops with urge surfing audio therapy and real-time streak tracking.",
    images: ["/icons/icon-512x512.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Urge Relief",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLdData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://urge-relief.in/#software",
      "name": "Urge Relief (Quitcia)",
      "url": "https://urge-relief.in",
      "applicationCategory": "HealthApplication",
      "operatingSystem": "Web, Android, iOS",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
      "description": "Urge Relief is a science-based habit management and urge-surfing app designed to help individuals overcome addictive impulses and build lasting discipline.",
    },
    {
      "@type": "WebSite",
      "@id": "https://urge-relief.in/#website",
      "url": "https://urge-relief.in",
      "name": "Urge Relief",
      "description": "Science-backed urge surfing, habit tracking, and mindfulness audio therapy.",
      "inLanguage": "en-US",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeProvider>
          <PostHogProvider>
            <PostHogPageView />
            {children}
            <OfflineManager />
          </PostHogProvider>
          {/* Render the First-Time Social Popup */}
          <WelcomeSocialPopup />
          
          {/* Render the PWA Install Popup globally */}
          <InstallPopup />

          {/* Android-only: request fullscreen on first tap to hide browser chrome */}
          <MobileFullscreen />
          
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}