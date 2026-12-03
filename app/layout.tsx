import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppNavigation } from "./components/AppNavigation";
import { WorkspaceMarketProvider } from "./components/WorkspaceMarketProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "QuantScope | Market Strategy Lab";
const description =
  "A global index, ETF, and commodity research workspace for charts, indicators, strategy backtests, and automated screening.";

export const metadata: Metadata = {
  metadataBase: new URL("http://127.0.0.1:3000"),
  title,
  description,
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title,
    description,
    type: "website",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <WorkspaceMarketProvider>{children}<AppNavigation /></WorkspaceMarketProvider>
      </body>
    </html>
  );
}
