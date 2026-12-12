"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import type { Obituary } from "@/lib/contracts";

const date = (value?: string | null) => value ? new Intl.DateTimeFormat("ko-KR", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Seoul" }).format(new Date(value)) : "미정";
export default function ObituaryView() {
  const [data, setData] = useState<Obituary | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const id = window.location.pathname.split("/").filter(Boolean)[1];
    if (!id || id === "view" || !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) { setError("올바른 부고장 공유 링크로 접속해 주세요."); return; }
    api<{ ok: true; obituary: Obituary }>(`/api/obituaries/${encodeURIComponent(id)}`, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]) })
      .then(result => setData(result.obituary))
      .catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "부고장을 불러오지 못했습니다."); });
    return () => controller.abort();
  }, []);
  async function copy(value: string, message: string) {
    try { await navigator.clipboard.writeText(value); setStatus(message); }
    catch { setStatus("자동 복사가 지원되지 않습니다. 내용을 직접 선택해 복사해 주세요."); }
  }
  if (error) return <main className="mx-auto max-w-xl px-6 py-24"><h1 className="font-serif text-2xl">부고 안내</h1><p role="alert" className="mt-6 text-sm leading-7">{error}</p><a className="action mt-8" href="/">홈으로</a></main>;
  if (!data) return <main role="status" className="px-6 py-24 text-center text-sm text-slate-500">부고장을 불러오고 있습니다.</main>;
  return <main className="mx-auto min-h-screen max-w-xl px-6 py-16 sm:py-24"><header className="border-b border-[#C5A059] pb-10 text-center"><p className="text-xs tracking-[.3em] text-[#9b783d]">訃 告</p><h1 className="font-serif mt-8 text-3xl leading-relaxed">{data.deceased_name}</h1>{data.age != null && <p className="mt-3 text-sm text-slate-500">향년 {data.age}세</p>}<p className="mt-7 text-sm leading-8 text-slate-600">삼가 고인의 명복을 빕니다.</p></header>
    <dl className="my-8 divide-y divide-slate-200">{[["빈소", `${data.funeral_home}${data.room_no ? ` · ${data.room_no}` : ""}`], ["주소", data.address || "별도 안내"], ["임종", date(data.passed_at)], ["발인", date(data.funeral_at)], ["장지", data.burial_site || "별도 안내"]].map(([label, value]) => <div key={label} className="grid grid-cols-[4rem_1fr] gap-4 py-5 text-sm leading-7"><dt className="text-slate-500">{label}</dt><dd className="break-words">{value}</dd></div>)}</dl>
    {data.address && <a href={`https://map.naver.com/p/search/${encodeURIComponent(data.address)}`} target="_blank" rel="noopener noreferrer" className="action w-full">빈소 위치 확인</a>}
    {!!data.chief_mourners.length && <section className="mt-10 border-t border-slate-200 pt-8"><h2 className="font-serif text-xl">상주</h2><ul className="mt-5 space-y-3">{data.chief_mourners.map((person, i) => <li key={i} className="flex gap-6 text-sm"><span className="min-w-14 text-slate-500">{person.relation}</span><span>{person.name}</span></li>)}</ul></section>}
    {data.message && <section className="mt-10 bg-white p-6"><h2 className="font-serif text-lg">가족의 말씀</h2><p className="mt-4 whitespace-pre-wrap break-words text-sm leading-8 text-slate-600">{data.message}</p></section>}
    {!!data.accounts_json.length && <section className="mt-10"><h2 className="font-serif text-xl">마음 전하실 곳</h2>{data.accounts_json.map((account, i) => <article key={i} className="mt-4 border border-slate-200 bg-white p-5"><p className="text-sm">{account.bank} · {account.holder}</p><p className="mt-3 select-all break-all text-sm text-slate-600">{account.account}</p><button type="button" className="mt-4 border border-slate-300 px-3 py-2 text-xs" onClick={() => void copy(account.account, "계좌번호를 복사했습니다.")}>계좌번호 복사</button></article>)}</section>}
    <button type="button" className="action mt-10 w-full" onClick={() => void copy(window.location.href, "부고장 링크를 복사했습니다.")}>부고장 링크 복사</button><p role="status" className="mt-4 text-center text-xs text-slate-500">{status}</p><p className="mt-12 text-center text-[10px] text-slate-400">유가족이 제공한 정보로 작성된 부고장입니다.</p>
  </main>;
}
