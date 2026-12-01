import type { Metadata, Viewport } from "next";
import { Orbitron, Inter } from "next/font/google";
import "./globals.css";
import GlobalWidgets from "@/components/GlobalWidgets";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#00ff88",
};

export const metadata: Metadata = {
  title: "AgriNexus World OS | 스마트팜 운영",
  description: "스마트팜과 로봇의 운영 사례를 시뮬레이션하고 창업자가 업무를 검토하는 콘솔입니다.",
  keywords: ["스마트팜", "AI", "IoT", "자동화", "농업기술", "초지능", "AGI", "에이전트"],
  authors: [{ name: "AgriNexus Team" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AgriNexus",
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/icon-192x192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body
        className={`${orbitron.variable} ${inter.variable} antialiased`}
      >
        {children}
        {/* 글로벌 위젯 (AI 어시스턴트, 음성 제어) */}
        <GlobalWidgets />
      </body>
    </html>
  );
}


