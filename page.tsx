"use client";

import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import { captureAttribution, trackConversion } from "./lib/tracking";
import type { EventType } from "./lib/contracts";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Flower2, MapPin, Menu, Phone, ShieldCheck, X } from "lucide-react";

// 실제 운영 정보로 교체한 후 공개하세요. 번호가 없으면 연결되지 않도록 처리합니다.
const BRAND = { name: process.env.NEXT_PUBLIC_BRAND_NAME || "포항예원상조", phone: process.env.NEXT_PUBLIC_PHONE || "010-8258-5533", phoneLabel: process.env.NEXT_PUBLIC_PHONE || "010-8258-5533", director: "성명 등록 예정" };
const plans = [
  { name: "무빈소 가족장", price: 180, caption: "빈소 없이, 가까운 가족과", staff: "장례지도사 1명", vehicle: "운구 차량 1대", items: ["오동나무 관", "대마 수의", "입관 및 화장 절차 안내"] },
  { name: "실속 가족장", price: 260, caption: "가족 중심의 간결한 배웅", staff: "장례지도사 1명 · 의전 도우미 2명", vehicle: "리무진 또는 버스 1대", items: ["오동나무 관", "대마 수의", "입관 및 발인 의전"] },
  { name: "표준 일반장", price: 360, caption: "조문부터 발인까지 빈틈없이", staff: "장례지도사 2명 · 의전 도우미 4명", vehicle: "리무진 · 버스 각 1대", items: ["오동나무 관", "대마 수의", "입관 및 발인 의전"] },
  { name: "프리미엄 의전", price: 480, caption: "더 세심한 인력과 의전 구성", staff: "장례지도사 2명 · 의전 도우미 6명", vehicle: "리무진 · 버스 각 1대", items: ["오동나무 관", "대마 수의", "전담 팀장 현장 의전"] },
];
const guests = [{ name: "50명 이하", price: 0, detail: "기본 인력" }, { name: "100명 내외", price: 30, detail: "도우미 2명 추가" }, { name: "200명 이상", price: 60, detail: "도우미 4명 추가" }];
const halls = [
  { name: "포항세명기독병원 장례식장", area: "남구 · 대도동", tip: "병원 내 장례식장 이용 시 고인 이송 경로와 빈소 입실 가능 시간을 먼저 확인하세요." },
  { name: "포항성모병원 장례식장", area: "남구 · 대잠동", tip: "조문객 예상 인원에 맞는 빈소와 주차 등록 방법을 시설에 확인해 안내합니다." },
  { name: "좋은선린병원 장례식장", area: "북구 · 대신동", tip: "북구 방문 조문객의 이동을 고려해 빈소 위치와 야간 출입 동선을 확인하세요." },
  { name: "경상북도포항의료원 장례식장", area: "북구 · 용흥동", tip: "빈소 사용료와 안치료, 입관실 사용료가 각각 어떻게 청구되는지 확인하세요." },
  { name: "에스포항병원 장례식장", area: "남구 · 이동", tip: "이용 가능한 빈소와 접객 공간, 음식 주문 기준을 접수 전 확인하세요." },
  { name: "포항국화원 장례식장", area: "북구 · 흥해읍", tip: "흥해 지역 이동 시간과 발인 당일 화장시설까지의 운구 동선을 함께 확인하세요." },
];
const money = (value: number) => `${value.toLocaleString("ko-KR")}만 원`;

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div initial={reduced ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.8, ease: "easeOut" }} className={className}>{children}</motion.div>;
}

export default function Page() {
  const [plan, setPlan] = useState(1);
  const [guest, setGuest] = useState(0);
  const [burial, setBurial] = useState(0);
  const [hall, setHall] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const [notice, setNotice] = useState(false);
  const [estimateStatus, setEstimateStatus] = useState<{ key: string; message: string } | null>(null);
  const [recording, setRecording] = useState(false);
  const [completed, setCompleted] = useState("");
  const calling = useRef(false);
  useEffect(() => { captureAttribution(); }, []);
  const chosen = plans[plan];
  const total = chosen.price + guests[guest].price;
  const selectionKey = `${plan}:${guest}:${burial}`;
  const estimateMeta = { plan: chosen.name, guest: guests[guest].name, burial: burial === 0 ? "화장" : "매장", base_amount_krw: chosen.price * 10000, extra_amount_krw: guests[guest].price * 10000, total_amount_krw: total * 10000 };
  const navigation = [["브랜드 철학", "philosophy"], ["정찰제 상품안내", "estimate"], ["포항 장례식장 가이드", "network"], ["1분 예상견적", "estimate"], ["이용후기", "reviews"]];
  const call = async (event: EventType = "phone_click") => {
    if (!BRAND.phone) { setNotice(true); return; }
    if (calling.current) return;
    calling.current = true;
    try { await trackConversion(event, event === "consult_request" ? estimateMeta : undefined); }
    finally { window.location.href = `tel:${BRAND.phone}`; calling.current = false; }
  };
  const phoneLink = { href: BRAND.phone ? `tel:${BRAND.phone}` : "#contact", onClick: (e: MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); void call(); } };
  const finishEstimate = async () => {
    if (recording || completed === selectionKey) return;
    setRecording(true); setEstimateStatus(null);
    try {
      if (await trackConversion("estimate_complete", estimateMeta)) { setCompleted(selectionKey); setEstimateStatus({ key: selectionKey, message: "선택하신 견적이 기록되었습니다." }); }
      else setEstimateStatus({ key: selectionKey, message: "견적 저장에 실패했습니다. 금액을 확인하신 후 다시 시도해 주세요." });
    } finally { setRecording(false); }
  };

  return <main className="site bg-[#F8F7F4] text-[#1E293B]">
    <style jsx global>{`
      @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;500;600;700&display=swap');
      @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css');
      html { scroll-behavior: smooth; scroll-padding-top: 108px; }
      body { margin: 0; background: #F8F7F4; }
      .site { font-family: 'Pretendard', sans-serif; -webkit-font-smoothing: antialiased; }
      .site .font-serif { font-family: 'Noto Serif KR', serif; }
      .site button, .site a { -webkit-tap-highlight-color: transparent; }
      .site button { cursor: pointer; }
      .site :focus-visible { outline: 2px solid #C5A059; outline-offset: 5px; }
      .site ::selection { background: #C5A059; color: #0F172A; }
      @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
    `}</style>

    <div className="bg-[#0F172A] px-5 py-2 text-center text-[10px] tracking-wide text-slate-300">브랜드 시안 · 상품 구성 및 운영 정보는 예시이며, 실제 계약 조건과 다를 수 있습니다.</div>
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#F8F7F4]/95 backdrop-blur-lg">
      <div className="mx-auto flex h-24 max-w-[1440px] items-center justify-between gap-6 px-6 lg:px-12">
        <a href="#" aria-label={`${BRAND.name} 홈`} className="flex items-center gap-3">
          <Flower2 strokeWidth={1.25} size={34} className="text-[#C5A059]" />
          <span><span className="font-serif block text-xl font-semibold tracking-tight">{BRAND.name}</span><span className="mt-1 block text-[8px] tracking-[.27em] text-[#64748B]">YEWON FUNERAL SERVICE</span></span>
        </a>
        <nav aria-label="주 메뉴" className="hidden items-center gap-6 xl:flex">{navigation.map(([label, id]) => <a key={label} href={`#${id}`} className="text-[13px] font-medium transition-colors hover:text-[#a37d3b]">{label}</a>)}</nav>
        <a {...phoneLink} className="hidden items-center gap-2 border border-[#C5A059] px-4 py-3 text-xs font-semibold md:flex"><Phone size={14} strokeWidth={1.25} />24시간 긴급 접수 {BRAND.phoneLabel}</a>
        <button aria-label={menu ? "메뉴 닫기" : "메뉴 열기"} aria-expanded={menu} aria-controls="mobile-navigation" onClick={() => setMenu(!menu)} className="p-2 xl:hidden">{menu ? <X strokeWidth={1.25} /> : <Menu strokeWidth={1.25} />}</button>
      </div>
      {menu && <nav id="mobile-navigation" aria-label="모바일 메뉴" className="border-t border-slate-200 bg-[#F8F7F4] px-6 py-4 xl:hidden">{navigation.map(([label, id]) => <a key={label} href={`#${id}`} onClick={() => setMenu(false)} className="block py-3 text-sm">{label}</a>)}</nav>}
    </header>

    <section className="relative isolate flex min-h-[calc(100svh-120px)] items-center overflow-hidden bg-[#0F172A] text-white">
      <div role="img" aria-label="차분한 추모 공간의 꽃" className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=2400&q=85')" }} />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(15,23,42,.98)_0%,rgba(15,23,42,.9)_40%,rgba(15,23,42,.45)_100%)]" />
      <div className="absolute inset-y-16 right-[12%] hidden w-px bg-white/10 lg:block" />
      <div className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-12 lg:py-16">
        <Reveal>
          <p className="mb-3 text-sm text-[#d8bd87]">포항 북구·남구 후불제 상조</p>
          <h1 className="font-serif text-3xl leading-snug sm:text-5xl">포항 가족장 비용과<br />무빈소 장례 가격 안내</h1>
          <dl className="mt-6 grid max-w-xl grid-cols-2 gap-x-6 gap-y-3">{plans.map(item => <div key={item.name} className="border-t border-white/25 pt-2"><dt className="text-sm text-slate-300">{item.name}</dt><dd className="mt-1 text-xl text-white">{money(item.price)}</dd></div>)}</dl>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-200">상조 서비스 기본 가격 예시입니다. 빈소·안치실 사용료, 음식값, 화장료와 장지 비용은 별도입니다.</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a {...phoneLink} className="flex items-center justify-center gap-3 bg-[#C5A059] px-6 py-5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#d5b578]"><Phone size={17} strokeWidth={1.25} />장례 비용 전화 상담<span className="font-semibold">{BRAND.phoneLabel}</span></a>
            <a href="#estimate" className="flex items-center justify-center gap-6 border border-white/40 px-6 py-5 text-sm transition-colors hover:bg-white/10">1분 만에 장례 비용 계산하기<ArrowUpRight size={17} strokeWidth={1.25} /></a>
          </div>

        </Reveal>
        <nav aria-label="장례 준비 안내" className="mt-6 flex flex-wrap gap-5 text-sm text-slate-200"><a href="/funeral-guide/" className="underline underline-offset-4">임종 전 준비와 상을 당했을 때의 장례 절차</a><a href="#network" className="flex items-center gap-2"><ArrowDown size={14} strokeWidth={1.25} />포항 장례식장 위치</a></nav>
      </div>
      <span className="absolute bottom-16 right-10 hidden text-[10px] tracking-[.35em] text-white/40 [writing-mode:vertical-rl] lg:block">POHANG · SINCE YOUR FIRST CALL</span>
    </section>

    <section aria-label="운영 기준 예시" className="bg-[#1E293B] text-white"><div className="mx-auto grid max-w-[1440px] grid-cols-2 px-6 py-10 lg:grid-cols-4 lg:px-12">{[
      ["30분 내", "포항 북구·남구 전 지역 긴급 출동"], ["0원", "사전 납입금 · 미고지 추가 비용"], ["100% 정규직", "국가자격증 보유 장례지도사 직접 의전"], ["24시간 365일", "야간·새벽 임종 상담 및 운구 지원"],
    ].map(([value, label], i) => <div key={value} className={`px-3 py-5 lg:px-7 ${i ? "lg:border-l lg:border-slate-700" : ""}`}><p className="font-serif text-2xl text-[#d8bd87] lg:text-3xl">{value}</p><p className="mt-3 text-[11px] leading-5 text-slate-300">{label}</p></div>)}</div></section>

    <section id="estimate" className="mx-auto max-w-[1280px] px-6 py-24 lg:px-12 lg:py-32">
      <Reveal><p className="eyebrow text-[10px] font-semibold tracking-[.25em] text-[#9b783d]">01 / TRANSPARENT PRICING</p><div className="mt-5 flex flex-wrap items-end justify-between gap-6"><div><h2 className="font-serif text-3xl leading-relaxed tracking-tight lg:text-[38px]">투명한 장례 비용,<br className="sm:hidden" /> 직접 확인하세요</h2><p className="mt-5 max-w-2xl text-sm leading-7 text-[#64748B]">전화 상담 전, 원하시는 장례 형태를 선택해 보세요.<br />예상 서비스 비용과 포함 내역을 바로 확인하실 수 있습니다.</p></div><span className="border-b border-[#C5A059] pb-2 text-xs text-[#9b783d]">사전 가입 없이 · 장례 종료 후 정산</span></div></Reveal>
      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <Reveal className="space-y-10">
          <fieldset><legend className="mb-5 text-sm font-semibold"><span className="mr-3 text-[#a68142]">01</span>장례 형태를 선택해 주세요</legend><div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{plans.map((item, i) => <button key={item.name} type="button" aria-pressed={plan === i} onClick={() => setPlan(i)} className={`relative border p-5 text-left transition-colors ${plan === i ? "border-[#0F172A] bg-[#0F172A] text-white" : "border-[#E2E8F0] bg-white hover:border-[#C5A059]"}`}><span className="flex items-center justify-between text-sm font-semibold">{item.name}{plan === i && <Check size={16} strokeWidth={1.25} className="text-[#C5A059]" />}</span><span className={`mt-2 block text-[11px] ${plan === i ? "text-slate-400" : "text-[#64748B]"}`}>{item.caption}</span><span className="mt-5 block text-xl tracking-tight">{money(item.price)}</span></button>)}</div></fieldset>
          <fieldset><legend className="mb-5 text-sm font-semibold"><span className="mr-3 text-[#a68142]">02</span>예상 조문객 규모</legend><div className="grid grid-cols-3 gap-2">{guests.map((item, i) => <button key={item.name} type="button" aria-pressed={guest === i} onClick={() => setGuest(i)} className={`border px-2 py-4 text-center transition-colors ${guest === i ? "border-[#a68142] bg-[#C5A059]/10" : "border-[#E2E8F0] bg-white hover:border-[#C5A059]"}`}><span className="block text-xs font-semibold sm:text-sm">{item.name}</span><span className="mt-2 block text-[11px] text-[#9b783d]">+{money(item.price)}</span><span className="mt-1 block text-[10px] text-[#64748B]">{item.detail}</span></button>)}</div>{plan === 0 && <p className="mt-3 text-xs leading-5 text-[#64748B]">무빈소 가족장은 조문 접객이 없는 구성입니다. 규모 선택 시 도우미 인력만 추가되며, 빈소·접객 서비스는 포함되지 않습니다.</p>}</fieldset>
          <fieldset><legend className="mb-5 text-sm font-semibold"><span className="mr-3 text-[#a68142]">03</span>장법 선택</legend><div className="grid grid-cols-2 gap-3">{["화장", "매장"].map((label, i) => <button key={label} type="button" aria-pressed={burial === i} onClick={() => setBurial(i)} className={`border p-4 text-left ${burial === i ? "border-[#a68142] bg-[#C5A059]/10" : "border-[#E2E8F0] bg-white"}`}><span className="flex items-center gap-2 text-sm"><span className={`h-3 w-3 rounded-full border ${burial === i ? "border-[#a68142] bg-[#a68142] ring-2 ring-[#F8F7F4] ring-offset-1" : "border-slate-300"}`} />{label}</span><span className="mt-2 block text-[10px] text-[#64748B]">{i === 0 ? "포항 지역 화장시설 절차 안내" : "장지 의전 지원"}</span></button>)}</div></fieldset>
          <div><button type="button" onClick={() => void finishEstimate()} disabled={recording || completed === selectionKey} className="w-full border border-[#0F172A] px-5 py-4 text-sm font-medium disabled:opacity-50">{recording ? "견적 기록 중…" : completed === selectionKey ? "견적 확인 완료" : "선택한 견적으로 계산 완료"}</button><p role="status" className="mt-3 text-xs leading-6 text-[#64748B]">{estimateStatus?.key === selectionKey ? estimateStatus.message : ""}</p></div>
        </Reveal>
        <Reveal className="border border-[#E2E8F0] bg-white shadow-[0_16px_60px_-35px_rgba(15,23,42,.25)] lg:sticky lg:top-32">
          <div className="h-1 bg-[#C5A059]" /><div className="p-7 sm:p-9"><div className="flex items-center justify-between"><span className="text-[10px] tracking-[.2em] text-[#64748B]">YOUR ESTIMATE</span><Flower2 size={22} strokeWidth={1.25} className="text-[#C5A059]" /></div><h3 className="font-serif mt-6 text-2xl">가족의 선택을 담은 견적</h3><p className="mt-2 text-xs text-[#64748B]">{chosen.name} · {guests[guest].name} · {burial === 0 ? "화장" : "매장"}</p>
          <div className="my-7 border-y border-dashed border-slate-300 py-6"><p className="text-xs text-[#64748B]">예상 상조 서비스 금액 <span className="text-[10px]">(부가세 포함 예시)</span></p><p aria-live="polite" aria-atomic="true" className="mt-3 text-[43px] font-medium tracking-[-.06em] text-[#0F172A]">{total.toLocaleString("ko-KR")}<span className="ml-2 text-lg font-normal tracking-normal">만 원</span></p><div className="mt-5 flex justify-between text-xs text-[#64748B]"><span>기본 상품</span><span>{money(chosen.price)}</span></div><div className="mt-3 flex justify-between text-xs text-[#64748B]"><span>추가 도우미 인력</span><span>+{money(guests[guest].price)}</span></div></div>
          <p className="mb-4 text-xs font-semibold">선택하신 구성에 포함됩니다</p><ul className="space-y-3">{[...chosen.items, chosen.staff, chosen.vehicle, burial === 0 ? "화장 예약 및 행정 절차 안내" : "장지 이동 및 하관 절차 안내", ...(guest ? [guests[guest].detail] : [])].map(item => <li key={item} className="flex items-start gap-2 text-xs leading-5 text-[#64748B]"><Check size={14} strokeWidth={1.25} className="mt-0.5 shrink-0 text-[#a68142]" />{item}</li>)}</ul>
          <div className="mt-7 bg-[#F8F7F4] p-4 text-[10px] leading-5 text-[#64748B]">별도 비용: 빈소·안치실 등 시설 사용료, 접객 음식, 화장료, 장지 비용. 차량 거리·인력 시간 등 상세 조건은 상담 시 확정합니다. 위 금액은 전체 장례 총비용이 아닙니다.</div><button type="button" onClick={() => void call("consult_request")} className="mt-6 flex w-full items-center justify-between bg-[#0F172A] px-5 py-5 text-xs font-medium text-white transition-colors hover:bg-[#26334a]">이 견적으로 무료 사전상담 신청<ArrowRight size={16} strokeWidth={1.25} /></button><p className="mt-3 text-center text-[10px] text-[#64748B]">상담 신청은 전화 연결로 진행됩니다.</p></div>
        </Reveal>
      </div>
    </section>

    <section id="network" className="bg-white px-6 py-24 lg:px-12 lg:py-32"><div className="mx-auto max-w-[1184px]"><Reveal><div className="flex items-center gap-3 text-[10px] font-semibold tracking-[.25em] text-[#9b783d]"><span>02 / LOCAL KNOWLEDGE</span><span className="h-px w-12 bg-[#C5A059]" /></div><h2 className="font-serif mt-5 text-3xl leading-relaxed tracking-tight lg:text-[38px]">포항 장례식장 위치와 시설 비용 확인</h2><p className="mt-5 text-sm leading-7 text-[#64748B]">포항 지역 주요 장례식장의 위치와 이용 전 확인할 사항을 안내합니다.<br />시설별 빈소 현황·이용 요금은 해당 장례식장에 확인이 필요합니다.</p></Reveal>
      <Reveal className="mt-12 grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">{halls.map((item, i) => <article key={item.name} className={`border transition-colors ${hall === i ? "border-[#C5A059] bg-[#F8F7F4]" : "border-[#E2E8F0]"}`}><button type="button" aria-expanded={hall === i} aria-controls={`hall-${i}`} onClick={() => setHall(hall === i ? null : i)} className="w-full p-6 text-left"><span className="flex items-center justify-between"><span className="flex items-center gap-2 text-[11px] text-[#64748B]"><MapPin size={14} strokeWidth={1.25} />{item.area}</span><span className="text-[10px] text-slate-400">0{i + 1}</span></span><span className="mt-7 block text-base font-medium tracking-tight">{item.name}</span><span className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-[11px] text-[#64748B]">이용 전 확인 사항<ChevronDown size={15} strokeWidth={1.25} className={`transition-transform ${hall === i ? "rotate-180" : ""}`} /></span></button>{hall === i && <div id={`hall-${i}`} className="px-6 pb-6"><p className="text-xs leading-6 text-[#64748B]">{item.tip}</p><a href={`https://map.naver.com/p/search/${encodeURIComponent(item.name)}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs text-[#9b783d]">지도에서 위치 확인<ArrowUpRight size={13} strokeWidth={1.25} /></a></div>}</article>)}</Reveal><p className="mt-5 text-[10px] leading-5 text-[#64748B]">지역 안내용 목록입니다. 공식 제휴·빈소 확보를 의미하지 않으며, 시설명·소재지·운영 여부는 공개 전 확인이 필요합니다.</p>
    </div></section>

    <section id="philosophy" className="mx-auto max-w-[1280px] px-6 py-24 lg:px-12 lg:py-32"><Reveal className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-20"><div className="relative flex min-h-[430px] flex-col justify-between bg-[#e9e7e1] p-8"><div className="flex items-center justify-between text-[9px] tracking-[.2em] text-[#64748B]"><span>THE PEOPLE BEHIND YEWON</span><span>PORTRAIT / 01</span></div><div className="flex flex-1 flex-col items-center justify-center py-12 text-[#9c9b95]"><ShieldCheck size={70} strokeWidth={0.65} /><p className="font-serif mt-6 text-sm">현장을 지키는 사람의 얼굴</p><p className="mt-3 text-[10px]">실제 대표 장례지도사 사진 등록 영역</p></div><div className="border-t border-black/10 pt-5"><p className="text-xs text-[#64748B]">대표 장례지도사</p><p className="font-serif mt-2 text-xl">{BRAND.director}</p></div></div><div className="flex flex-col justify-center"><p className="text-[10px] font-semibold tracking-[.25em] text-[#9b783d]">03 / OUR PRINCIPLES</p><h2 className="font-serif mt-5 text-3xl leading-[1.65] tracking-tight lg:text-[36px]">영업사원이 아닌,<br />현장을 지키는 장례지도사가<br />직접 상담합니다.</h2><p className="mt-6 text-sm leading-8 text-[#64748B]">임종 직후 무엇을 먼저 해야 할지, 어떤 비용을 확인해야 할지.<br className="hidden sm:block" />전화 한 통부터 발인 이후 행정 절차까지, 담당자가 안내합니다.</p><div className="mt-7 flex flex-wrap gap-2"><span className="border border-[#d9d5cb] px-3 py-2 text-[10px] text-[#64748B]">보건복지부 장례지도사 국가자격 · 확인 후 등록</span><span className="border border-[#d9d5cb] px-3 py-2 text-[10px] text-[#64748B]">현장 경력 · 확인 후 등록</span></div><div className="mt-10 border-y border-[#d9d5cb] py-7"><p className="text-[9px] tracking-[.25em] text-[#9b783d]">A PROMISE TO YOUR FAMILY</p><blockquote className="font-serif mt-4 text-lg leading-9">“노잣돈이나 부당한 추가 요금을<br />절대 요구하지 않겠습니다.”</blockquote><p className="mt-4 text-[11px] leading-6 text-[#64748B]">선택하신 서비스와 비용을 서면으로 먼저 안내하고,<br />추가 선택 사항은 유가족의 동의 후 진행한다는 운영 원칙입니다.</p></div></div></Reveal></section>

    <section id="reviews" className="border-y border-[#E2E8F0] bg-white px-6 py-16"><Reveal className="mx-auto flex max-w-[1184px] flex-col justify-between gap-7 md:flex-row md:items-center"><div><p className="text-[10px] tracking-[.25em] text-[#9b783d]">FAMILY VOICES</p><h2 className="font-serif mt-4 text-2xl">가족의 경험을, 있는 그대로.</h2></div><p className="max-w-md text-xs leading-7 text-[#64748B]">현재 공개된 이용후기가 없습니다.<br />실제 이용 가족의 동의를 받은 후기만 등록합니다.</p></Reveal></section>

    <section id="contact" className="bg-[#eeeae1] px-6 py-16"><Reveal className="mx-auto flex max-w-[1184px] flex-col justify-between gap-8 md:flex-row md:items-center"><div><p className="font-serif text-2xl leading-relaxed">상담만 받으셔도 괜찮습니다.</p><p className="mt-3 text-sm text-[#64748B]">지금 필요한 절차부터 차분하게 안내해 드립니다.</p></div><a {...phoneLink} className="flex items-center gap-5 text-2xl font-medium tracking-tight"><Phone size={24} strokeWidth={1.25} className="text-[#9b783d]" />{BRAND.phoneLabel}<ArrowUpRight size={20} strokeWidth={1.25} /></a></Reveal></section>

    <footer className="bg-[#0F172A] px-6 pb-36 pt-16 text-slate-400 md:pb-12 lg:px-12"><div className="mx-auto max-w-[1184px]"><div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-10 sm:flex-row"><div><a href="#" className="font-serif text-2xl text-[#d8bd87]">{BRAND.name}</a><p className="mt-3 text-[9px] tracking-[.25em]">A DIGNIFIED FAREWELL, IN POHANG</p></div><div className="text-xs leading-7"><p className="text-slate-200">24시간 직통 상담</p><a {...phoneLink} className="text-xl text-white">{BRAND.phoneLabel}</a></div></div><div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row"><div className="text-[11px] leading-7"><p>상호 {BRAND.name} (예시) <span className="mx-2 text-slate-600">|</span> 대표자 등록 예정 <span className="mx-2 text-slate-600">|</span> 사업자등록번호 등록 예정</p><p>소재지 경상북도 포항시 · 상세 주소 등록 예정</p><p className="mt-3 text-[10px] text-slate-500">© {new Date().getFullYear()} YEWON. All rights reserved. · 공개 전 운영 정보 확인이 필요한 시안입니다.</p></div><details className="max-w-sm text-[11px]"><summary className="cursor-pointer text-slate-300">개인정보처리방침 안내</summary><p className="mt-4 leading-6">견적 완료·전화·상담 버튼을 누르면 유입 경로(UTM), 기기 유형, 페이지 경로, 체류 시간 및 선택한 견적이 서버에 기록됩니다. 상담은 전화로 연결되며 통화 내용은 수집하지 않습니다. 운영 전 처리 주체·보유기간·문의처를 포함한 정식 개인정보처리방침을 게시해야 합니다.</p></details></div></div></footer>

    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#d9d5cb] md:hidden"><p className="bg-[#F8F7F4] px-3 py-2 text-center text-[10px] text-[#64748B]">상담만 받으셔도 괜찮습니다. 절차부터 안내해 드립니다.</p><div className="grid grid-cols-[.8fr_1.2fr] bg-[#0F172A] pb-[env(safe-area-inset-bottom)]"><a href="#estimate" className="flex items-center justify-center py-5 text-xs text-white">견적 계산기</a><a {...phoneLink} className="flex items-center justify-center gap-2 bg-[#C5A059] py-5 text-xs font-semibold text-[#0F172A]"><Phone size={16} strokeWidth={1.25} />24시간 긴급 전화연결</a></div></div>
    {notice && <div role="status" className="fixed inset-x-4 top-32 z-[60] mx-auto flex max-w-md items-start gap-4 border border-[#C5A059] bg-[#F8F7F4] p-5 shadow-lg"><div><p className="text-sm font-semibold">실제 상담 번호를 등록해 주세요</p><p className="mt-2 text-xs leading-6 text-[#64748B]">현재는 브랜드 시안으로, 상담 전화번호가 아직 등록되지 않았습니다. 실제 운영 시 전화 상담을 이용하실 수 있습니다.</p></div><button type="button" aria-label="안내 닫기" onClick={() => setNotice(false)} className="shrink-0 p-1"><X size={17} strokeWidth={1.25} /></button></div>}
  </main>;
}
