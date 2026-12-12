"use client";

import { useState, type FormEvent } from "react";
import { ManagementShell } from "@/components/management-shell";
import { api, adminHeaders } from "@/lib/api-client";
import { obituarySchema, type CreatedObituary, type ObituaryInput } from "@/lib/contracts";

const fields = [
  ["deceased_name", "고인 성함", "text", true, 80], ["age", "향년", "number", false, 3],
  ["funeral_home", "장례식장", "text", true, 150], ["room_no", "빈소 호실", "text", false, 80],
  ["address", "빈소 주소", "text", false, 300], ["burial_site", "장지", "text", false, 200],
  ["passed_at", "임종 일시 (한국 시간)", "datetime-local", false, 30], ["funeral_at", "발인 일시 (한국 시간)", "datetime-local", false, 30],
] as const;
export default function CreateObituary() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreatedObituary | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy || created) return;
    const form = new FormData(event.currentTarget);
    setBusy(true); setError("");
    try {
      const value = (key: string) => String(form.get(key) ?? "").trim();
      const date = (key: string) => value(key) ? `${value(key)}:00+09:00` : null;
      const chief_mourners = value("chief_mourners").split("\n").filter(line => line.trim()).map(line => {
        const [relation, ...name] = line.split(":");
        if (!name.length) return { relation: "상주", name: relation.trim() };
        return { relation: relation.trim(), name: name.join(":").trim() };
      });
      const accounts_json = value("accounts").split("\n").filter(line => line.trim()).map(line => {
        const parts = line.split("|").map(part => part.trim());
        if (parts.length !== 3) throw new Error("계좌는 한 줄에 은행 | 예금주 | 계좌번호 형식으로 입력해 주세요.");
        return { bank: parts[0], holder: parts[1], account: parts[2] };
      });
      const parsed = obituarySchema.safeParse({ deceased_name: value("deceased_name"), age: value("age") ? Number(value("age")) : null, funeral_home: value("funeral_home"), room_no: value("room_no"), address: value("address"), burial_site: value("burial_site"), passed_at: date("passed_at"), funeral_at: date("funeral_at"), chief_mourners, accounts_json, message: value("message") } satisfies ObituaryInput);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "입력 내용을 확인해 주세요.");
      const result = await api<CreatedObituary>("/api/obituaries", { method: "POST", headers: { "Content-Type": "application/json", ...adminHeaders(value("admin_token")) }, body: JSON.stringify(parsed.data), signal: AbortSignal.timeout(15000) });
      setCreated(result);
    } catch (e) { setError(e instanceof Error ? e.message : "부고장 등록에 실패했습니다."); }
    finally { setBusy(false); }
  }
  async function copy() {
    if (!created) return;
    try { await navigator.clipboard.writeText(created.shareUrl); setCopyStatus("공유 링크를 복사했습니다."); }
    catch { setCopyStatus("복사하지 못했습니다. 아래 링크를 직접 선택해 복사해 주세요."); }
  }
  return <ManagementShell title="모바일 부고장 등록" subtitle="빈소와 발인 정보를 입력하면 가족·조문객에게 전달할 공유 링크가 생성됩니다.">
    {created ? <section className="border border-[#C5A059] bg-white p-8"><h2 className="font-serif text-xl">부고장이 등록되었습니다.</h2><label className="mt-6 block text-xs">공유 링크<input className="field mt-2" value={created.shareUrl} readOnly onFocus={e => e.target.select()} /></label><div className="mt-6 flex flex-wrap gap-3"><a className="action" href={`/obituary/${created.id}`}>부고장 열기</a><button className="action" type="button" onClick={() => void copy()}>공유 링크 복사</button></div><p role="status" className="mt-4 text-sm text-slate-500">{copyStatus}</p></section> : <form onSubmit={event => void submit(event)} className="space-y-7 border border-slate-200 bg-white p-5 sm:p-8">
      <label className="block text-sm">관리자 키 *<input name="admin_token" type="password" className="field mt-2" autoComplete="off" required minLength={32} maxLength={512} /></label>
      <div className="grid gap-6 sm:grid-cols-2">{fields.map(([name, label, type, required, max]) => <label key={name} className="block text-sm">{label}{required ? " *" : ""}<input className="field mt-2" name={name} type={type} required={required} maxLength={max} {...(type === "number" ? { min: 0, max: 150, step: 1 } : {})} /></label>)}</div>
      <label className="block text-sm">상주 명단<span className="mt-1 block text-xs text-slate-500">한 줄에 한 명씩 ‘관계: 성함’ 형식으로 입력해 주세요.</span><textarea name="chief_mourners" rows={4} maxLength={4000} className="field mt-2" placeholder={"배우자: 김OO\n자녀: 이OO"} /></label>
      <label className="block text-sm">부의금 계좌 (선택)<span className="mt-1 block text-xs text-slate-500">한 줄에 한 계좌씩 ‘은행 | 예금주 | 계좌번호’ 형식으로 입력해 주세요.</span><textarea name="accounts" rows={3} maxLength={2000} className="field mt-2" placeholder="은행 | 예금주 | 계좌번호" /></label>
      <label className="block text-sm">상주 인사말<textarea name="message" rows={5} maxLength={2000} className="field mt-2" /></label>
      <label className="flex items-start gap-3 bg-[#F8F7F4] p-4 text-xs leading-6"><input name="consent" type="checkbox" required className="mt-1.5" /><span>유가족의 동의를 받아 등록합니다. 공유 링크를 아는 사람은 성함·상주·계좌 정보를 볼 수 있으며, 링크가 다른 사람에게 전달될 수 있음을 확인했습니다.</span></label>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}<button type="submit" className="action" disabled={busy}>{busy ? "등록 중…" : "부고장 등록 및 공유 링크 만들기"}</button>
    </form>}
  </ManagementShell>;
}
