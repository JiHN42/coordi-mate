import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#6c5ce7",
};

export const metadata: Metadata = {
  title: "CoordiMate AI — 피부과/성형외과 시술 시뮬레이터",
  description:
    "AI 기반 피부과/성형외과 시술 Before & After 시뮬레이션. 시술 전 사진을 업로드하고 원하는 시술을 입력하면 AI가 시술 후 결과를 예측합니다.",
  keywords: ["피부과", "성형외과", "AI", "시뮬레이션", "Before After"],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CoordiMate",
  },
  icons: {
    apple: "/icons/icon-192x192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        {/* Background ambient effects */}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[var(--color-accent-primary)] opacity-[0.03] blur-[120px]" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[var(--color-accent-pink)] opacity-[0.03] blur-[120px]" />
          <div className="absolute top-[40%] left-[50%] w-[400px] h-[400px] rounded-full bg-[var(--color-accent-cyan)] opacity-[0.02] blur-[120px]" />
        </div>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}

