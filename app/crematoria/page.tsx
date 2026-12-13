import Directory from "../funeral-homes/directory";
import {CremationFees} from "../../components/cremation-fees";
import {cremationSource} from "../../lib/crematoria";

const title="포항 화장장 찾기 | 우현·구룡포 화장 비용과 예약";
const description="포항시립화장장과 구룡포시립화장장의 관내·관외 요금, e하늘 예약 확인 방법, 전화번호와 길찾기를 안내합니다.";
export const metadata={title:{absolute:title},description,openGraph:{title,description,locale:"ko_KR"},
  alternates:{canonical:new URL("/crematoria/",process.env.SITE_URL).href}};

export default function Crematoria(){
  return <main>
    <header className="bg-[#101d32] text-white">
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-6 md:px-10">
        <nav className="flex flex-wrap items-center justify-between gap-3 border-b border-white/20 pb-5">
          <a className="font-serif text-xl text-[#e4c68c]" href="/">포항 장례 비용 안내</a>
          <a className="text-sm" href="/funeral-homes/">포항 장례식장 찾기 ↗</a>
        </nav>
        <h1 className="font-serif mt-9 text-3xl md:text-4xl">포항 화장장 찾기</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">북구 우현과 남구 구룡포 두 곳입니다. 예약 내역의 시설명을 확인하고 길찾기를 선택하세요.</p>
      </div>
    </header>
    <div className="mx-auto max-w-6xl px-5 pb-16 md:px-10">
      <Directory cremation/>
      <CremationFees/>
      <aside className="mt-8 border-l-2 border-[#bd9855] bg-white p-6">
        <h2 className="font-serif text-xl">발인 전 확인할 사항</h2>
        <p className="my-3 text-sm leading-7">시설에 예약 회차와 도착 마감 시각, 필요한 서류와 이용료를 문의하세요. 이 페이지에는 실시간 예약 잔여석이 표시되지 않습니다.</p>
        <a className="action" href="https://www.15774129.go.kr/" target="_blank" rel="noreferrer">e하늘 장사정보시스템 ↗</a>
      </aside>
      <p className="mt-6 text-xs text-slate-600">주소·전화 출처　<a className="underline" href={cremationSource}>한국장례문화진흥원 화장시설 안내</a> · 2026. 12. 13. 확인</p>
    </div>
  </main>;
}
