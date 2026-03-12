import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CRYPTSK LatencyWatch - Network Latency & Jitter Monitor",
  description: "Production-ready open-source network monitoring tool by CRYPTSK Pvt Ltd. Continuously monitor latency, jitter, and packet loss with CLI + Web dashboard.",
  keywords: ["latency", "jitter", "network monitoring", "ping", "packet loss", "network diagnostics", "open source", "CRYPTSK", "Linux security"],
  authors: [{ name: "CRYPTSK Pvt Ltd", url: "https://cryptsk.com" }],
  publisher: "CRYPTSK Pvt Ltd",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "CRYPTSK LatencyWatch",
    description: "Network Latency & Jitter Monitor - Open Source Tool by CRYPTSK Pvt Ltd",
    url: "https://cryptsk.com",
    siteName: "CRYPTSK LatencyWatch",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "CRYPTSK LatencyWatch",
    description: "Network Latency & Jitter Monitor - Open Source Tool",
    creator: "@cryptsk",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="author" href="https://cryptsk.com" />
      </head>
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
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
