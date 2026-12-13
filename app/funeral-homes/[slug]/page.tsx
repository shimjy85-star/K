import { notices } from "../../../lib/notice-sources";
import { hallGuide } from "../../../lib/hall-guide";
import { Directions } from "../../../components/directions";
import { notFound } from "next/navigation";
import { halls, venueMap } from "../../../lib/halls";
import { GuideCall } from "../../funeral-guide/phone";

export const dynamicParams = false;
export function generateStaticParams() {
  return halls.map(({slug}) => ({slug}));
}
type Props = { params: Promise<{slug:string}> };
async function getHall({params}: Props) {
  const {slug} = await params;
  return halls.find(h => h.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const h = await getHall(props);
  const guide=hallGuide[h.slug];
  const board=notices.some(n=>n.slug===h.slug);
  const title = guide.name + (board?" 비용과 빈소 현황":" 위치와 빈소 비용 문의");
  const description = h.address+" · "+h.phone+". "+guide.question+(board?" 부고·지도.":"");
  return {
    title:{absolute:title}, description, openGraph: {title, description, locale:"ko_KR"},
    ...(process.env.SITE_URL && {alternates:{canonical:new URL("/funeral-homes/"+h.slug+"/",process.env.SITE_URL).href}}),
  };
}

export default async function Facility(props: Props) {
  const h = await getHall(props);
  const guide=hallGuide[h.slug];
  const data = {
    "@context":"https://schema.org", "@type":"FuneralHome",
    name:h.name, address:"경상북도 "+h.address, telephone:h.phone,
  };
  const others = halls.filter(other => other.area === h.area && other.slug !== h.slug);
  return <main className="mx-auto max-w-2xl px-5 py-9">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replaceAll("<","\\u003c")}} />
    <nav className="flex gap-4 text-sm underline"><a href="/">홈</a><a href={"/funeral-homes/#"+h.area}>포항 {h.area} 장례식장</a></nav>
    <div id="directions" className="my-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-serif break-keep text-3xl leading-relaxed">{guide.name}</h1>
      <Directions hall={h}/>
    </div>
    <p className="text-lg">{h.address}</p>
    {guide.name.replaceAll(" ","")!==h.name.replaceAll(" ","")&&<p className="mt-1 text-sm">등록 시설명 · {h.name}</p>}
    {notices.some(n=>n.slug===h.slug)&&<a className="mt-4 inline-block underline" href={"/funeral-homes/board/#"+h.slug}>빈소 현황·부고 확인하기 ↗</a>}
    <div className="my-5 grid gap-3 sm:grid-cols-2">
      <a className="action" href={"tel:"+h.phone}>시설 문의 {h.phone}</a>
      <a className="border border-slate-400 p-3 text-center" href={venueMap(h)}>네이버 지도에서 위치 보기</a>
    </div>
    <p className="text-sm leading-6 text-slate-600">주소와 연락처는 <a className="underline" href="https://www.gb.go.kr/Main/open_contents/section/ftc/page.do?LARGE_CODE=1130&MEDIUM_CODE=40&SMALL_CODE=150&mnu_uid=16490">경상북도 2025년 1월 시설 목록</a> 기준입니다. 출발 전 시설에 빈소 호실과 출입구를 확인하세요.</p>
    {h.slug === "medical-center" && <a className="mt-5 block underline" href="/cost/#facility-cost">포항의료원 일반실과 안치실 사용료 계산하기</a>}
    <section className="mt-7 bg-white p-5">
      <h2 className="font-serif text-xl">{guide.question}</h2>
      <p className="my-3 leading-7">{guide.answer}</p>
      <p className="text-sm leading-6 text-slate-600"><a className="underline" href={"https://funeral.kimgoon.kr/hall/detail/"+guide.source}>배웅 시설 정보·신고 항목 보기</a> · 2026년 12월 확인. 요금은 11월 신고 자료 기준이며 실제 정산액은 시설에 확인하세요.</p>
    </section>
    <h2 className="font-serif mb-3 mt-8 text-xl">빈소와 비용을 문의할 때</h2>
    <blockquote className="border-l-2 border-[#C5A059] bg-white p-5 leading-8">“{h.name}에 가족장을 문의드립니다. 조문객은 약 50명인데 작은 빈소를 사용할 수 있을까요? 오늘 저녁부터 모실 경우 안치료와 빈소 사용료는 언제부터 계산되나요?”</blockquote>
    <p className="mt-4 leading-7">빈소 없이 진행하실 경우에는 안치실과 입관실만 이용할 수 있는지, 가족이 모일 공간과 이용 시간이 어떻게 되는지 확인하세요.</p>
    <h2 className="font-serif mb-3 mt-8 text-xl">상조 의전 비용 예시</h2>
    <div className="flex flex-wrap gap-4 underline"><a href="/cost/family/">가족장 비용</a><a href="/cost/no-room/">무빈소 장례 비용</a></div>
    <GuideCall />
    <a className="mt-5 block underline" href="/crematoria/">발인 후 이동할 우현·구룡포 화장장 요금과 예약 안내</a>
    <h2 className="font-serif mb-4 mt-9 text-xl">{h.area}의 다른 장례식장</h2>
    <ul className="space-y-3">{others.map(other=><li key={other.slug}><a className="underline" href={"/funeral-homes/"+other.slug+"/"}>{other.name}</a> · {other.address}</li>)}</ul>
  </main>;
}
