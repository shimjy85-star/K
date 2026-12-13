import Directory from "./directory";
import { GuideCall } from "../funeral-guide/phone";

const title="포항 장례식장 11곳 | 빈소 현황·시설 비용·전화번호";
const description="포항 장례식장별 대표전화와 네이버 지도에서 위치를 확인하세요. 빈소 사용료, 안치료와 입관실 비용을 문의할 때 필요한 질문을 안내합니다.";
export const metadata = {
  title:{absolute:title}, description, openGraph:{title,description,locale:"ko_KR"},
  ...(process.env.SITE_URL && {alternates:{canonical:new URL("/funeral-homes/",process.env.SITE_URL).href}}),
};

export default function Homes() {
  return <main>
    <header className="bg-[#101d32] text-white">
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-6 md:px-10">
        <nav className="flex items-center justify-between border-b border-white/20 pb-5">
          <a className="font-serif text-xl text-[#e4c68c]" href="/">포항 장례 비용 안내</a>
          <a className="text-sm" href="/#estimate">장례 비용 계산하기 ↗</a>
        </nav>
        <h1 className="font-serif mt-9 text-3xl md:text-4xl">포항 장례식장 찾기</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">북구와 남구 11곳의 위치를 확인하고 빈소에 직접 문의하세요.</p>
        <a className="mt-5 inline-block bg-[#C5A059] px-5 py-3 text-sm font-semibold text-[#0F172A]" href="/funeral-homes/board/">포항 고인 찾기 · 7곳 빈소 현황 ↗</a>
        <a className="mt-4 inline-block px-5 py-3 text-sm underline underline-offset-4" href="/crematoria/">포항 화장장 찾기 ↗</a>
      </div>
    </header>
    <div className="mx-auto max-w-6xl px-5 pb-16 md:px-10">
      <Directory />
      <nav aria-label="장례식장 이용 안내" className="mt-7 grid gap-3 border-t pt-5 text-sm underline sm:grid-cols-2">
        <a href="/funeral-homes/semyung/">세명기독병원 장례식장 안치료와 운구 문의</a>
        <a href="/funeral-homes/citizen/">포항시민장례식장 빈소 현황과 접객실 비용</a>
        <a href="/funeral-homes/stmary/">성모병원 장례식장 빈소 사용료</a>
        <a href="/cost/#facility-cost">포항의료원 장례식장 비용 계산</a>
      </nav>
      <a className="mt-8 block underline" href="/cost/">상조 가격과 장례식장 별도 비용 비교하기</a>
      <aside className="mt-8 border-l-2 border-[#bd9855] bg-white p-6">
        <h2 className="font-serif text-xl">빈소를 정하기 전이라면</h2>
        <p className="mt-3 text-sm leading-7">조문객 수를 알려주고 빈소와 안치실의 하루 사용료, 입관실 비용, 음식 최소 주문량을 물어보세요.</p>
        <div className="max-w-sm"><GuideCall /></div>
      </aside>
      <p className="mt-6 text-xs leading-6 text-slate-500"><a className="underline" href="https://www.gb.go.kr/page/12566/12962.do">경상북도 장례식장 현황</a> · 2026년 12월 13일 대조. 방문 전 시설에 운영 여부를 확인하세요.</p>
    </div>
  </main>;
}
