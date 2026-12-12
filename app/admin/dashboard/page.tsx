"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ManagementShell } from "@/components/management-shell";
import { SearchPerformance } from "@/components/search-performance";
import { api, ApiError, adminHeaders } from "@/lib/api-client";
import type { ConversionSummary, EventType } from "@/lib/contracts";

const eventLabels: Record<EventType, string> = { phone_click: "전화 클릭", estimate_complete: "견적 완료", consult_request: "상담 연결 클릭" };
export default function Dashboard() {
  const [token, setToken] = useState("");
  const [days, setDays] = useState(7);
  const [data, setData] = useState<ConversionSummary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [updated, setUpdated] = useState("");
  useEffect(() => {
    let active = true;
    let inFlight = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const controller = new AbortController();
    async function load() {
      if (inFlight || document.hidden) return;
      inFlight = true;
      setLoading(true);
      try {
        const result = await api<ConversionSummary>(`/api/conversions/summary?days=${days}`, { headers: token ? adminHeaders(token) : {}, signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]) });
        if (active) { setData(result); setError(""); setUpdated(new Date().toLocaleTimeString("ko-KR", { timeZone: "Asia/Seoul" })); }
      } catch (e) {
        if (!active) return;
        if (e instanceof ApiError && e.status === 401) {
          setData(null); setError("관리자 키를 입력해 주세요.");
          if (timer) clearInterval(timer);
        } else setError(e instanceof Error ? e.message : "집계를 불러오지 못했습니다.");
      } finally { inFlight = false; if (active) setLoading(false); }
    }
    void load();
    if (token) timer = setInterval(() => void load(), 15000);
    const visible = () => { if (!document.hidden) void load(); };
    document.addEventListener("visibilitychange", visible);
    return () => { active = false; controller.abort(); if (timer) clearInterval(timer); document.removeEventListener("visibilitychange", visible); };
  }, [token, days, refresh]);
  const login = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const value = String(new FormData(form).get("admin_token") ?? "").trim();
    setToken(value); setData(null); setError(""); setRefresh(value => value + 1); form.reset();
  };
  return <ManagementShell title="유입 경로별 전환 현황" subtitle="D1에 기록된 이벤트를 기준으로 집계합니다. 로그인 후 15초마다 갱신하며, 모든 시간은 한국 시간입니다.">
    <form onSubmit={login} className="mb-8 flex flex-col items-end gap-3 border border-slate-200 bg-white p-5 sm:flex-row"><label className="w-full text-xs">관리자 키<input name="admin_token" type="password" autoComplete="off" required minLength={32} maxLength={512} className="field mt-2" placeholder="서버에 설정한 ADMIN_TOKEN" /></label><button className="action shrink-0" type="submit">{token ? "키 변경" : "접속"}</button>{token && <button type="button" className="action shrink-0" onClick={() => { setToken(""); setData(null); }}>로그아웃</button>}</form>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><label className="text-sm">집계 기간 <select aria-label="집계 기간" value={days} onChange={e => { setDays(Number(e.target.value)); setData(null); }} className="ml-3 border border-slate-300 bg-white p-2">{[1, 7, 30, 90].map(day => <option key={day} value={day}>최근 {day}일</option>)}</select></label><div className="flex items-center gap-4"><p aria-live="polite" className="text-xs text-slate-500">{loading ? "갱신 중…" : updated ? `마지막 갱신 ${updated} KST` : "인증 후 조회"}</p><button type="button" disabled={loading} onClick={() => setRefresh(value => value + 1)} className="border border-slate-300 px-3 py-2 text-xs disabled:opacity-50">새로고침</button></div></div>
    {error && <p role="alert" className="mb-6 border border-amber-300 bg-amber-50 p-4 text-sm">{error}{data ? " 마지막 성공 데이터를 표시하고 있습니다." : ""}</p>}
    {data && <>
      <SearchPerformance token={token} days={days} />
      <p className="mb-4 text-xs text-slate-500">{data.period.from} ~ {data.period.to} (KST)</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["전화 클릭", data.totals.phone_clicks], ["견적 완료", data.totals.estimate_completes], ["상담 연결 클릭", data.totals.consult_requests], ["전체 이벤트", data.totals.total_events]].map(([label, value]) => <article key={label} className="border border-slate-200 bg-white p-6"><h2 className="text-xs text-slate-500">{label}</h2><p className="mt-4 text-3xl">{Number(value).toLocaleString("ko-KR")}<span className="ml-2 text-sm text-slate-500">건</span></p></article>)}</div>
      <section className="mt-10"><h2 className="font-serif mb-4 text-xl">검색어별 전환 이벤트</h2><p className="mb-4 text-xs leading-6 text-slate-500">utm_term으로 전달된 검색어 기준입니다. 방문자 수·광고 노출 수·실제 통화 완료 수를 의미하지 않습니다.</p><div className="overflow-x-auto border border-slate-200 bg-white"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-slate-100 text-xs"><tr>{["검색어", "전화 클릭", "견적 완료", "상담 연결", "전체"].map(label => <th key={label} scope="col" className="p-4 font-medium">{label}</th>)}</tr></thead><tbody>{data.terms.map(row => <tr key={row.utm_term} className="border-t border-slate-200"><th scope="row" className="max-w-sm break-words p-4 font-normal">{row.utm_term}</th><td className="p-4">{row.phone_clicks}</td><td className="p-4">{row.estimate_completes}</td><td className="p-4">{row.consult_requests}</td><td className="p-4">{row.total_events}</td></tr>)}{!data.terms.length && <tr><td colSpan={5} className="p-8 text-center text-slate-500">선택한 기간에 기록된 이벤트가 없습니다.</td></tr>}</tbody></table></div></section>
      <section className="mt-10"><h2 className="font-serif mb-4 text-xl">최근 전환 로그 · 최대 30건</h2><div className="overflow-x-auto border border-slate-200 bg-white"><table className="w-full min-w-[750px] text-left text-xs"><thead className="bg-slate-100"><tr>{["시각 (KST)", "이벤트", "유입 / 검색어", "기기 · 체류", "경로 · 선택 내역"].map(label => <th key={label} scope="col" className="p-4">{label}</th>)}</tr></thead><tbody>{data.recent.map(row => <tr key={row.id} className="border-t border-slate-200"><td className="whitespace-nowrap p-4">{row.created_at}</td><td className="p-4">{eventLabels[row.event_type]}</td><td className="max-w-xs break-words p-4">{row.utm_source || "직접 / 미제공"} · {row.utm_medium || "—"}<br />{row.utm_term || "검색어 미제공"}</td><td className="p-4">{row.device_type ?? "—"}<br />{row.stay_seconds}초</td><td className="max-w-xs break-words p-4">{row.page_path}<details className="mt-2"><summary>추가 정보</summary><pre className="mt-2 whitespace-pre-wrap break-all">{JSON.stringify(row.meta, null, 2)}</pre></details></td></tr>)}{!data.recent.length && <tr><td colSpan={5} className="p-8 text-center text-slate-500">최근 로그가 없습니다.</td></tr>}</tbody></table></div></section>
    </>}
  </ManagementShell>;
}
