import Board from "./board";

const title="포항 장례식장 7곳 빈소 현황·부고 안내";
const description="세명기독병원, 성모병원, 쉴낙원, 국화원, 포항의료원, 시민, 천상 장례식장의 부고와 빈소 안내를 한곳에서 확인하세요.";
export const metadata={
  title:{absolute:title},description,openGraph:{title,description,locale:"ko_KR"},
  alternates:{canonical:new URL("/funeral-homes/board/",process.env.SITE_URL).href}
};
export default function Page(){
  return <main className="min-h-screen bg-[#F8F7F4] pb-16">
    <header className="bg-[#0F172A] text-white">
      <div className="mx-auto max-w-[1580px] px-4 py-6 sm:px-8">
        <nav className="flex flex-wrap justify-between gap-3 border-b border-white/20 pb-5 text-sm">
          <a className="font-serif text-[#e4c68c]" href="/">포항 장례 비용 안내</a>
          <a href="/crematoria/">포항 화장장 찾기 ↗</a>
          <a href="/funeral-homes/">장례식장 11곳 위치·전화 ↗</a>
        </nav>
        <h1 className="mt-7 font-serif text-2xl leading-snug md:text-4xl">포항 장례식장 빈소 현황</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">시설에서 제공하는 화면입니다. 빈소와 발인 시각은 변경될 수 있으니 방문 전 해당 시설에 확인하세요.</p>
      </div>
    </header>
    <Board />
  </main>;
}
