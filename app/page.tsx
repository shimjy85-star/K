// 메인 화면의 원본은 요청하신 루트 page.tsx에서 유지합니다.
import Home from "../page";
export default function Page() {
  const website = {
    "@context": "https://schema.org", "@type": "WebSite",
    name: process.env.NEXT_PUBLIC_BRAND_NAME || "포항 장례 비용 안내",
    url: process.env.SITE_URL, inLanguage: "ko-KR",
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(website).replaceAll("<", "\\u003c")}} /><Home /></>;
}
const description = "포항 무빈소 장례 180만 원, 실속 가족장 260만 원 등 상조 가격 예시와 별도 비용을 비교하세요. 상담 010-8258-5533";
export const metadata = {
  description,
  openGraph: {
    title: "포항 장례 비용 안내 | 가족장·무빈소 장례 가격",
    description, locale: "ko_KR", type: "website", url: process.env.SITE_URL,
  },
  ...(process.env.SITE_URL && { alternates: { canonical: new URL("/", process.env.SITE_URL).href } }),
  ...(process.env.NAVER_SITE_VERIFICATION && { verification: { other: { "naver-site-verification": process.env.NAVER_SITE_VERIFICATION } } }),
};
