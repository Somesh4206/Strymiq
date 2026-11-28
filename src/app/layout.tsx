import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { StrymiqApp } from "@/components/app/StrymiqApp";
import { RegisterServiceWorker } from "@/components/app/RegisterServiceWorker";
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
  title: {
    default: "Strymiq — Interactive Media & TV Discovery Hub",
    template: "%s · Strymiq",
  },
  description:
    "Discover, track, and rate TV shows legally. Trailers, cast, episodes, schedules, personal watchlists and smart recommendations — powered by TVMaze.",
  keywords: ["TV shows", "series tracker", "watchlist", "TVMaze", "recommendations", "Strymiq"],
  applicationName: "Strymiq",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Strymiq — Interactive Media & TV Discovery Hub",
    description:
      "A legal TV discovery platform: trailers, metadata, episodes, watchlists and recommendations powered by TVMaze.",
    siteName: "Strymiq",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B0F19" },
    { media: "(prefers-color-scheme: light)", color: "#F4F6FB" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="bottom-right" richColors closeButton />
          <RegisterServiceWorker />
        </ThemeProvider>
      </body>
    </html>
  );
}
