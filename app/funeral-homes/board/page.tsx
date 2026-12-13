import Board from "./board";

const title="포항 고인 찾기 | 장례식장 7곳 빈소 현황·부고·발인 안내";
const description="포항 고인 찾기 안내입니다. 세명기독병원, 성모병원, 포항시민장례식장 등 7곳의 빈소 안내와 부고에서 호실과 발인 시간을 확인하세요.";
export const metadata={
  title:{absolute:title},description,openGraph:{title,description,locale:"ko_KR"},
  alternates:{canonical:new URL("/funeral-homes/board/",process.env.SITE_URL).href}
};
export default function Page(){
  return <main className="min-h-screen bg-[#F8F7F4] pb-16">
    <header className="bg-[#0F172A] text-white">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
        <nav className="flex flex-wrap justify-between gap-3 border-b border-white/20 pb-5 text-sm">
          <a className="font-serif text-[#e4c68c]" href="/">포항 장례 비용 안내</a>
          <a href="/crematoria/">포항 화장장 찾기 ↗</a>
          <a href="/funeral-homes/">장례식장 11곳 위치·전화 ↗</a>
        </nav>
        <h1 className="mt-7 font-serif text-2xl leading-snug md:text-4xl">포항 고인 찾기 · 장례식장 빈소 현황</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">장례식장별로 공개된 부고를 확인할 수 있습니다. 빈소와 발인 시각은 변경될 수 있으니 방문 전 해당 시설에 확인하세요.</p>
      </div>
    </header>
    <Board />
    <section className="mx-auto mt-8 max-w-5xl px-4 sm:px-8">
      <div className="border-l-2 border-[#bd9855] bg-white p-6 text-sm leading-7">
        <h2 className="font-serif text-xl">포항에서 고인 성함으로 빈소를 찾으시나요?</h2>
        <p className="mt-3">부고 문자에 적힌 장례식장을 펼친 뒤 해당 시설의 안내 화면에서 고인 성함과 빈소 호실을 대조하세요. 동명이인이 있다면 상주 성함과 발인 날짜도 함께 확인하세요.</p>
        <p className="mt-2">이 페이지는 시설별 안내를 모아 둔 곳으로, 성함을 한 번에 검색하는 기능은 없습니다. 부고가 보이지 않으면 장례식장에 전화로 문의하세요.</p>
        <nav className="mt-4 flex flex-wrap gap-x-6 gap-y-2 underline underline-offset-4">
          <a href="/funeral-homes/">포항 장례식장 전화번호 찾기</a>
          <a href="/crematoria/">포항 화장장 위치와 길찾기</a>
        </nav>
      </div>
    </section>
  </main>;
}
