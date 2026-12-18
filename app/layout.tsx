import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "포항 장례 비용 안내 | 가족장·무빈소 장례 가격", template: "%s | 포항 장례 비용 안내" },
  description: "포항 장례 비용 예시 | 무빈소 120만 원, 절약형 180만 원, 일반형 280만 원. 상담 010-3334-1317.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ko"><head>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;500;600;700&display=swap" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css" />
  </head><body>{children}</body></html>;
}
