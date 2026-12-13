import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "포항 장례 비용 | 가족장·무빈소 장례 가격 | 포항예원상조", template: "%s | 포항예원상조" },
  description: "포항 무빈소 장례 비용 180만 원, 실속 가족장 260만 원 등 상조 서비스 가격 예시와 별도 비용을 비교하세요. 포항 장례식장 위치 안내 및 장례 상담 010-8258-5533.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ko"><head>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;500;600;700&display=swap" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css" />
  </head><body>{children}</body></html>;
}
