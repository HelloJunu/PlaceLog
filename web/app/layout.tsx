import type { ReactNode } from "react";
import "./globals.css";
import Layout from "@/commons/layout";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}