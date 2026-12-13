"use client";

import { useEffect, useState } from "react";

type QueryRow = { query: string; impressions: number; clicks: number };

// Search Console CSV의 따옴표, 쉼표, CRLF, UTF-8 BOM을 처리합니다.
function parseReport(source: string): QueryRow[] {
  const records: string[][] = [];
  let record: string[] = [], field = "", quoted = false;
  const input = source.replace(/^\uFEFF/, "");
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === '"') {
      if (quoted && input[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && char === ",") { record.push(field); field = ""; }
    else if (!quoted && (char === "\n" || char === "\r")) {
      if (char === "\r" && input[i + 1] === "\n") i++;
      record.push(field); records.push(record); record = []; field = "";
    } else field += char;
  }
  if (quoted) throw new Error("CSV 따옴표 형식을 확인해 주세요.");
  record.push(field); records.push(record);
  const headings = records.shift()!.map(s => s.trim().toLowerCase());
  const index = (pattern: RegExp) => headings.findIndex(name => pattern.test(name));
  const q = index(/query|queries|검색어|검색수|검색 키워드/), c = index(/clicks|클릭/), n = index(/impressions|노출/);
  if ([q,c,n].includes(-1)) throw new Error("검색어, 클릭수, 노출수가 포함된 검색어별 CSV를 선택해 주세요.");
  function count(value: string) {
    const raw = (value ?? "").replaceAll(",", "").trim();
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) throw new Error("클릭수와 노출수 열의 숫자를 확인해 주세요.");
    return Number(raw);
  }
  return records.filter(row => row.some(cell => cell.trim())).map(row => ({
    query: row[q]?.trim(), clicks: count(row[c]), impressions: count(row[n])
  })).sort((a,b) => b.impressions - a.impressions);
}

export function SearchPerformance({token,days}: {token:string;days:number}) {
  const [rows, setRows] = useState<QueryRow[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [paths, setPaths] = useState<{landing:string; destination:string; calls:number; estimates:number}[]>([]);
  const labels = new Map([["/", "홈"], ["/cost/family/", "가족장"], ["/cost/no-room/", "무빈소"], ["/funeral-homes/", "장례식장"], ["/funeral-guide/", "장례 절차"]]);
  const [naver,setNaver] = useState<{term:string; calls:number; estimates:number}[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    setRows([]); setName(""); setError(""); setNaver([]); setPaths([]);
    fetch("/api/search-report?days="+days,{headers:{Authorization:"Bearer "+token},signal:controller.signal,cache:"no-store"}).then(async response => {
      if (!response.ok) throw new Error("검색 보고서를 불러오지 못했습니다.");
      const report = await response.json() as {paths: typeof paths; naver: typeof naver; google: {rows: QueryRow[]; period: string; message: string}};
      if(controller.signal.aborted) return;
      setPaths(report.paths); setNaver(report.naver); setRows(report.google.rows); setName(report.google.period); setError(report.google.message);
    }).catch(e=>{if(!controller.signal.aborted)setError(e.message)});
    return ()=>controller.abort();
  },[days,token]);
  const visible = rows.filter(row => row.query.includes(filter.trim()));
  const impressions = visible.reduce((sum,row) => sum + row.impressions, 0);
  const clicks = visible.reduce((sum,row) => sum + row.clicks, 0);
  const rate = (c: number, n: number) => n ? (100*c/n).toFixed(1) + "%" : "—";
  return <section className="my-8 border border-slate-200 bg-white p-6">
    <details className="border-b pb-5">
      <summary className="font-serif text-lg">네이버 월간 검색 수요 · 2026년 12월 13일 조회</summary>
      <p className="my-4 text-sm text-slate-600">네이버 키워드 도구에서 조회한 검색어별 월간 검색수입니다. 지역 필터 없이 집계했으며 위 기간 선택과 무관합니다. 별표(*)는 네이버의 일부노출 표시입니다.</p>
      <table className="w-full text-left text-sm">
        <thead><tr><th>검색어</th><th>PC</th><th>모바일</th></tr></thead>
        <tbody>{[
          ["포항시민장례식장*",610,"2,720"], ["포항의료원장례식장*",300,800],
          ["포항장례식장*",130,700], ["포항성모병원장례식장*",130,590],
          ["포항세명기독병원장례식장*",120,560], ["포항국화원장례식장",150,520],
          ["포항장례","10 미만",40], ["포항무빈소장례","10 미만",20],
          ["포항무빈소장례비용","10 미만",10],
          ...["포항장례비용","포항장례가격","포항가족장비용","포항가족장","포항상조","포항후불제상조"].map(term=>[term,"10 미만","10 미만"])
        ].map(([term,pc,mobile])=><tr key={term} className="border-t"><td className="py-2">{term}</td><td>{pc}</td><td>{mobile}</td></tr>)}</tbody>
      </table>
    </details>
    <h3 className="mt-8 font-serif text-lg">네이버 검색 유입 후 행동</h3><p className="my-3 text-sm">선택 기간에 네이버 검색이나 네이버 UTM으로 확인된 유입의 전환입니다. 검색어가 전달된 경우에만 표시됩니다.</p>
    {naver.length ? <table className="w-full text-left"><thead><tr><th>검색어</th><th>전화·상담 클릭</th><th>견적 완료</th></tr></thead><tbody>{naver.map(r=><tr key={r.term}><td>{r.term}</td><td>{r.calls}</td><td>{r.estimates}</td></tr>)}</tbody></table> : <p>기간 내 네이버 전환 기록이 없습니다.</p>}
    <a className="underline" href="https://searchadvisor.naver.com/console/wmt/board" target="_blank" rel="noreferrer">네이버 서치어드바이저에서 자연검색 노출·클릭 확인</a>

    {paths.length > 0 && <div className="my-6 overflow-auto">
      <h3 className="mb-3 font-serif text-lg">네이버 첫 방문 페이지별 전환</h3>
      <table className="w-full min-w-[440px] text-left text-sm">
        <thead><tr><th>처음 본 페이지</th><th>버튼을 누른 페이지</th><th>전화·상담 클릭</th><th>견적 완료</th></tr></thead>
        <tbody>{paths.map(row => <tr key={JSON.stringify([row.landing,row.destination])} className="border-t">
          <td className="py-3">{labels.get(row.landing) ?? row.landing}</td>
          <td>{labels.get(row.destination) ?? row.destination}</td>
          <td>{row.calls}</td><td>{row.estimates}</td>
        </tr>)}</tbody>
      </table>
    </div>}
    <details className="mt-6 border-t pt-5"><summary>Google 검색 보고서 및 CSV</summary>
    <p className="my-3 text-sm text-slate-600">Google Search Console의 검색어별 노출·클릭을 자동 조회합니다. CSV로도 확인할 수 있습니다.</p>
    <label className="block text-sm">검색어 보고서 <input type="file" accept=".csv,text/csv" onChange={async e => {
      const file = e.target.files?.[0]; if (!file) return;
      try { if (file.size > 5000000) throw new Error("5MB 이하의 파일을 선택해 주세요.");
        setRows(parseReport(await file.text())); setName(file.name); setError(""); setFilter("");
      } catch (err) { setRows([]); setName(""); setError(err instanceof Error ? err.message : "파일을 읽을 수 없습니다."); }
    }} /></label>
    {error && <p role="alert">{error}</p>}
    {name && <><p className="my-4 text-xs">보고서 기간은 가져온 파일 기준 · {name}</p>
      <label className="block text-sm">검색어 필터<input className="field mt-2" value={filter} onChange={e=>setFilter(e.target.value)} /></label>
      <p className="my-4">표시된 검색어의 노출 {impressions.toLocaleString()}회 · 클릭 {clicks.toLocaleString()}회 · 클릭률 {rate(clicks,impressions)}</p>
      <div className="max-h-96 overflow-auto"><table className="w-full text-left text-sm"><thead><tr>{["검색어","노출","클릭","클릭률"].map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{visible.map((r,i)=><tr key={i} className="border-t"><td className="p-2">{r.query}</td><td>{r.impressions}</td><td>{r.clicks}</td><td>{rate(r.clicks,r.impressions)}</td></tr>)}</tbody></table></div>
    </>}
    </details>
  </section>;
}
