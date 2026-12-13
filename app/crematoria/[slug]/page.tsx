import {notFound} from "next/navigation";
import {CremationFees} from "../../../components/cremation-fees";
import {crematoria,cremationSource} from "../../../lib/crematoria";
import {Directions} from "../../../components/directions";

export const dynamicParams=false;
export const generateStaticParams=()=>crematoria.map(({slug})=>({slug}));
type Props={params:Promise<{slug:string}>};
async function facility({params}:Props){
  const {slug}=await params;
  return crematoria.find(c=>c.slug===slug)??notFound();
}
export async function generateMetadata(props:Props){
  const c=await facility(props);
  const title=(c.slug==="uhyeon"?"포항 우현화장장":"포항 구룡포화장장")+" 예약 확인·화장 비용·위치";
  const description=c.address+" · "+c.phone+". 관내·관외 화장료와 e하늘 예약 확인, 발인 전 길찾기 안내.";
  return {title:{absolute:title},description,openGraph:{title,description,locale:"ko_KR"},
    alternates:{canonical:new URL("/crematoria/"+c.slug+"/",process.env.SITE_URL).href}};
}
export default async function Detail(props:Props){
  const c=await facility(props);
  const other=crematoria.find(row=>row.slug!==c.slug)!;
  return <main className="mx-auto max-w-2xl px-5 py-9">
    <nav className="flex gap-4 text-sm underline"><a href="/">홈</a><a href="/crematoria/">포항 화장장 찾기</a></nav>
    <div id="directions" className="my-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-serif text-3xl">{c.name}</h1><Directions hall={c}/>
    </div>
    <p className="text-lg">{c.address} ({c.district})</p>
    <div className="my-5 grid gap-3 sm:grid-cols-2">
      <a className="action" href={"tel:"+c.phone}>시설 문의 {c.phone}</a>
      <a className="border border-slate-400 p-3 text-center" href={"https://map.naver.com/p/search/"+encodeURIComponent(c.address)}>네이버 지도에서 위치 보기</a>
    </div>
    <CremationFees slug={c.slug}/>
    <h2 className="mt-9 font-serif text-xl">발인 전 시설에 문의할 때</h2>
    <blockquote className="my-4 border-l-2 border-[#C5A059] bg-white p-5 leading-8">“{c.name}에 예약한 가족입니다. 예약 회차보다 얼마나 일찍 도착해야 하나요? 접수처 위치와 가족 차량 주차 장소, 준비할 서류와 이용료도 알려주세요.”</blockquote>
    <p className="text-sm leading-7">내비게이션의 도착지가 {c.area} {c.district}인지 확인하세요. 가족이 따로 이동한다면 예약 시설과 도착 시각을 함께 공유하세요.</p>
    <nav className="my-8 grid gap-4 border-t pt-6 underline">
      <a href={"/crematoria/"+other.slug+"/"}>{other.area} {other.name} 보기</a>
      <a href="/funeral-homes/">포항 장례식장 찾기</a>
      <a href="/funeral-guide/">가족이 함께 확인할 장례 준비 목록</a>
    </nav>
    <a className="text-sm text-slate-600 underline" href={cremationSource}>자료 출처 · 한국장례문화진흥원 화장시설 안내</a>
  </main>;
}
