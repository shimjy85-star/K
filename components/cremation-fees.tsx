import {crematoria} from "../lib/crematoria";

export function CremationFees({slug}:{slug?:string}){
  return <section className="mt-8 border border-slate-200 bg-white p-5">
    <h2 className="font-serif text-xl">{slug?"화장 비용과 예약 확인":"포항 화장장 관내·관외 요금 비교"}</h2>
    <p className="my-3 text-sm leading-6">15세 이상 1구 기준입니다. 일반 화장료와 개장유골 화장료는 구분해 문의하세요.</p>
    <table className="w-full text-right text-sm tabular-nums">
      <thead className="bg-[#14243a] text-white"><tr><th className="p-2 text-left">시설</th><th className="p-2">관내</th><th className="p-2">일반 관외</th></tr></thead>
      <tbody>{crematoria.filter(c=>!slug||c.slug===slug).map(c=><tr className="border-b" key={c.slug}>
        <th className="py-3 text-left">{c.district==="우현동"?"우현":"구룡포"}</th>
        <td className="p-2">{c.slug==="uhyeon"?"50,000":"40,000"}원</td>
        <td className="p-2">{c.slug==="uhyeon"?"400,000":"320,000"}원</td>
      </tr>)}</tbody>
    </table>
    <p className="mt-4 text-sm leading-6">관내 요금 적용과 감면에 필요한 주소 증빙은 시설에 확인하세요. <a className="underline" href="https://www.baeoung.com/info/gyeongbuk-pohangsi-crematorium">요금 출처 · 배웅, 2026년 11월 17일 기준</a></p>
    <h3 className="mb-2 mt-5 font-semibold">화장 예약 후 발인 시각을 정하려면</h3>
    <p className="leading-7">e하늘 장사정보시스템에서 예약한 시설명과 회차를 확인하세요. 장례지도사가 예약했다면 확인 내역을 가족에게 공유해 달라고 요청하세요. 화장 시작 시각보다 먼저 도착해야 하므로 접수 마감 시각에서 이동 시간과 주차 시간을 빼고 출발 시각을 정하세요.</p>
    {slug&&<a className="action mt-4" href="https://www.15774129.go.kr/">e하늘 장사정보시스템 ↗</a>}
  </section>;
}
