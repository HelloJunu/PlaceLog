import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Layout from "@/commons/layout";

export const metadata: Metadata = {
  title: "솔플레이스로그", // 브라우저 탭에 보이는 이름 
  description: "나만의 플레이스를 기록하는 서비스",
  // 검색 결과에 나오지 않게 요청
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}