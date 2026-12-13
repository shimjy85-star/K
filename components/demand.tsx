"use client";
import { useState } from "react";

const keywords = [
          ["포항시민장례식장*",610,"2,720"], ["포항의료원장례식장*",300,800],
          ["포항장례식장*",130,700], ["포항성모병원장례식장*",130,590],
          ["포항세명기독병원장례식장*",120,560], ["포항국화원장례식장",150,520],
          ["포항장례","10 미만",40], ["포항무빈소장례","10 미만",20],
          ["포항무빈소장례비용","10 미만",10],
          ...["포항장례비용","포항장례가격","포항가족장비용","포항가족장","포항상조","포항후불제상조"].map(term=>[term,"10 미만","10 미만"])
        ];

export function Demand() {
  const [mobile, setMobile] = useState(true);
  const [services, setServices] = useState(false);
  const top = keywords.filter(([term]) => String(term).includes("장례식장") !== services)
    .map(([name,pc,phone]) => {
      const count = mobile ? phone : pc;
      const value = Number(String(count).replace(",",""));
      return { name, count, value: Number.isFinite(value) ? value : null };
    }).sort((a,b)=>(b.value ?? -1)-(a.value ?? -1));
  const maximum = top[0]?.value || 1;
  return <section className="my-6 border border-slate-200 bg-white p-5 md:p-8">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h2 className="text-xl font-semibold">네이버 월간 검색량</h2>
        <p className="mt-2 text-xs text-slate-500">네이버 키워드 도구 · 2026. 12. 13. 조회 · 전국 기준</p></div>
      <div className="bg-slate-100 p-1">{["모바일","PC"].map((label,i)=>
        <button key={label} aria-pressed={mobile===(i===0)} onClick={()=>setMobile(i===0)} className="px-5 py-2 text-sm aria-pressed:bg-[#14243a] aria-pressed:text-white">{label}</button>)}</div>
    </div>
    <div className="mt-5 flex border-b text-sm">
      {["장례식장 찾기","장례·비용 상담"].map((label,i)=>
        <button key={label} aria-pressed={services === (i===1)} onClick={()=>setServices(i===1)}
          className="flex-1 border-b-2 border-transparent py-3 text-slate-500 aria-pressed:border-[#a47b36] aria-pressed:font-semibold aria-pressed:text-slate-900">{label}</button>)}
    </div>
    <div className="my-7 space-y-5">{top.map(row=>
      <div key={row.name} className="grid grid-cols-[1fr_auto] items-center gap-2 text-sm md:grid-cols-[12rem_1fr_5rem]">
        <span>{row.name}</span>
        <div className="order-last col-span-2 h-3 bg-slate-100 md:order-none md:col-span-1">
          {row.value !== null && <div className="h-full bg-[#355775] transition-all" style={{width:100*row.value/maximum+"%"}}/>}
        </div>
        <strong className="text-right tabular-nums">{row.value === null ? "10회 미만" : row.count+"회"}</strong>
      </div>)}</div>
    <p className="mb-4 text-xs text-slate-500">{services ? "10회 미만은 정확한 수치가 없어 막대를 생략합니다." : "* 네이버 일부노출 표시 · 검색량에는 조문객의 위치 검색도 포함될 수 있습니다."} 이 사이트의 노출수나 전화 클릭 수와는 다릅니다.</p>
    <details className="border-b pb-5">
      <summary className="font-serif text-lg">전체 검색어 15개 비교</summary>
      <p className="my-4 text-sm text-slate-600">네이버 키워드 도구에서 조회한 검색어별 월간 검색수입니다. 지역 필터 없이 집계했으며 조회일 기준 고정 자료입니다. 별표(*)는 네이버의 일부노출 표시입니다.</p>
      <table className="w-full text-left text-sm">
        <thead><tr><th>검색어</th><th>PC</th><th>모바일</th></tr></thead>
        <tbody>{keywords.map(([term,pc,mobile])=><tr key={term} className="border-t"><td className="py-2">{term}</td><td>{pc}</td><td>{mobile}</td></tr>)}</tbody>
      </table>
    </details>

  </section>;
}
