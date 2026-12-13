import { halls } from "../../lib/halls";
import { GuideCall } from "../funeral-guide/phone";

export const metadata = {
  title: "포항 장례식장 11곳 | 북구·남구 주소와 전화번호",
  description: "포항 장례식장별 대표전화와 네이버 지도에서 위치를 확인하세요. 빈소 사용료, 안치료와 입관실 비용을 문의할 때 필요한 질문을 안내합니다.",
  ...(process.env.SITE_URL && {alternates:{canonical:new URL("/funeral-homes/",process.env.SITE_URL).href}}),
};

export default function Homes() {
  return <main className="mx-auto max-w-4xl px-5 py-10">
    <a className="underline" href="/">포항예원상조 홈</a>
    <h1 className="font-serif my-6 text-3xl">포항 장례식장 위치와 전화번호</h1>
    <p className="leading-7">빈소를 알아보실 때는 예상 조문객 수를 알려주고 빈소와 안치실의 하루 사용료, 입관실 비용, 음식 최소 주문량을 물어보세요.</p>
    <p className="my-4 text-sm text-slate-600"><a className="underline" href="https://www.gb.go.kr/Main/open_contents/section/ftc/page.do?LARGE_CODE=1130&MEDIUM_CODE=40&SMALL_CODE=150&mnu_uid=16490">경상북도 장례식장 현황</a> · 2025년 1월 기준. 방문 전 운영 여부와 빈소를 확인하세요.</p>
    <section className="my-6 border-y border-slate-300 py-5">
      <h2 className="mb-3 font-semibold">이름으로 바로 찾기</h2>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {halls.map(h => <a className="bg-white p-3 underline underline-offset-4" key={h.slug} href={"/funeral-homes/"+h.slug+"/"}>
          {h.name.replace("전문장례식장","장례식장").replace("경상북도","").replace("교원예움 ","").replace("쉴낙원 ","")}
        </a>)}
      </div>
    </section>
    <nav className="flex gap-6 underline"><a href="#북구">북구 5곳</a><a href="#남구">남구 6곳</a></nav>
    {["북구","남구"].map(area => <section key={area} id={area}>
      <h2 className="font-serif my-6 text-2xl">{area}</h2>
      <div className="grid gap-4 md:grid-cols-2">{halls.filter(h=>h.area===area).map(h =>
        <article key={h.name} className="border border-slate-200 bg-white p-5">
          <h3 className="font-semibold"><a className="underline underline-offset-4" href={"/funeral-homes/"+h.slug+"/"}>{h.name} 이용 안내</a></h3>
          <p className="my-3 text-sm">{h.address}</p>
          <div className="flex flex-wrap justify-between gap-3 text-sm underline">
            <a href={"tel:"+h.phone}>시설 문의 {h.phone}</a>
            <a href={"https://map.naver.com/p/search/"+encodeURIComponent(h.address)}>네이버 지도</a>
          </div>
        </article>)}</div>
    </section>)}
    <GuideCall />
    <a className="mt-5 block underline" href="/#estimate">상조 상품 비용 계산하기</a>
  </main>;
}
