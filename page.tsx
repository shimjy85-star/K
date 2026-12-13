"use client";

import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import { captureAttribution, trackConversion } from "./lib/tracking";
import type { EventType } from "./lib/contracts";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Flower2, BookOpen, ScrollText, Flame, MapPin, Menu, Phone, ShieldCheck, X } from "lucide-react";

// 실제 운영 정보로 교체한 후 공개하세요. 번호가 없으면 연결되지 않도록 처리합니다.
const BRAND = { name: process.env.NEXT_PUBLIC_BRAND_NAME || "포항 장례 비용 안내", phone: process.env.NEXT_PUBLIC_PHONE || "010-8258-5533", phoneLabel: process.env.NEXT_PUBLIC_PHONE || "010-8258-5533", director: "성명 등록 예정" };
import { Directions } from "./components/directions";
import { plans } from "./lib/plans";
import { halls, venueMap } from "./lib/halls";
const guests = [{ name: "50명 이하", price: 0, detail: "기본 인력" }, { name: "100명 내외", price: 30, detail: "도우미 2명 추가" }, { name: "200명 이상", price: 60, detail: "도우미 4명 추가" }];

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
  const [heroVisible, setHeroVisible] = useState(true);
  useEffect(() => {
    const hero = document.querySelector(".memorial");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.intersectionRatio >= 0.55), {threshold: 0.55});
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);
  const [menu, setMenu] = useState(false);
  const [notice, setNotice] = useState(false);
  const [estimateStatus, setEstimateStatus] = useState<{ key: string; message: string } | null>(null);
  const [recording, setRecording] = useState(false);
  const [completed, setCompleted] = useState("");
  const calling = useRef(false);
  useEffect(() => { captureAttribution();
    const selected = new URLSearchParams(location.search).get("plan");
    if (selected === "no-room") setPlan(0); }, []);
  const chosen = plans[plan];
  const total = chosen.price + guests[guest].price;
  const selectionKey = `${plan}:${guest}:${burial}`;
  const estimateMeta = { plan: chosen.name, guest: guests[guest].name, burial: burial === 0 ? "화장" : "매장", base_amount_krw: chosen.price * 10000, extra_amount_krw: guests[guest].price * 10000, total_amount_krw: total * 10000 };
  const navigation = [["장례서비스", "services"], ["장지 안내", "resting-place"], ["빈소 현황", "/funeral-homes/board/"], ["상조 가격 안내", "/cost/"], ["장례식장 찾기", "/funeral-homes/"], ["화장장 찾기", "/crematoria/"], ["1분 예상견적", "estimate"], ["계약 전 확인", "philosophy"]];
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
    if (process.env.NEXT_PUBLIC_DISABLE_TRACKING === "1") {
      setCompleted(selectionKey);
      setEstimateStatus({ key: selectionKey, message: "예상 상조 비용은 " + money(total) + "입니다. 시설료와 식대 등은 별도입니다." });
      return;
    }
    setRecording(true); setEstimateStatus(null);
    try {
      if (await trackConversion("estimate_complete", estimateMeta)) { setCompleted(selectionKey); setEstimateStatus({ key: selectionKey, message: "선택하신 견적이 기록되었습니다." }); }
      else setEstimateStatus({ key: selectionKey, message: "견적 저장에 실패했습니다. 금액을 확인하신 후 다시 시도해 주세요." });
    } finally { setRecording(false); }
  };

  return <main className="site bg-[#F8F7F4] text-[#1E293B]">
    <style jsx global>{`
      html { scroll-behavior: smooth; scroll-padding-top: 108px; }
      body { margin: 0; background: #F8F7F4; }
      .site { font-family: 'Pretendard', sans-serif; -webkit-font-smoothing: antialiased; }
      .site .font-serif { font-family: 'Noto Serif KR', serif; }
      .site button, .site a { -webkit-tap-highlight-color: transparent; }
      .site button { cursor: pointer; }
      .site :focus-visible { outline: 2px solid #C5A059; outline-offset: 5px; }
      .site ::selection { background: #C5A059; color: #0F172A; }
      .memorial {min-height:max(480px,calc(100svh - 169px));padding:64px 0}
      .memorial:before {content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#080e16ad,transparent 75%)}
      @media(min-width:768px){
        .memorial img{filter:grayscale(.86) brightness(.77)}
        .memorial>div{padding-inline:8%}
        .memorial>div>p:first-child{font:500 clamp(17px,1.65vw,28px) "Noto Serif KR",serif;color:white;letter-spacing:-.04em}
        .memorial>div>p:first-child span{display:none}
        .memorial h1{color:#efd19b}
        .memorial div.mt-8{display:none}
        html{scroll-padding-bottom:100px}
      }
      @media(min-width:768px) and (max-width:1050px){.memorial img{object-position:37%}}
      @media(max-width:767px){
        .memorial {padding:clamp(110px,21svh,190px) 0 24px;min-height:0}
        .memorial img{height:75%;object-position:77% center}
        .memorial:before{background:linear-gradient(0deg,#0b0e12 25%,#0b0e12aa 56%,transparent 91%)}
        .memorial h1{font-size:min(6.55vw,38px);margin:12px 0}
        .memorial p{font-size:13px;line-height:1.7}
        .memorial div.mt-8{display:none}
        .price-panel{order:1;padding:18px 16px 22px}
        .price-panel p{font-size:12px;margin-bottom:10px}
        .price-panel a{padding:10px 14px}
        .price-panel strong{margin-top:3px}
        
      }
      @media(prefers-reduced-motion:no-preference){
        @keyframes settle{from{transform:scale(1.07)}to{transform:scale(1)}}
        @keyframes arrive{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        .memorial img{animation:settle 4.8s ease-out both}
        .memorial>div>*{animation:arrive .8s ease-out backwards}
        .memorial h1{animation-delay:.14s}
        .memorial p+h1+p{animation-delay:.28s}
        .memorial div.mt-8{animation-delay:.42s}
      }
      @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
    `}</style>


    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0c121a] text-white">
      <div className="mx-auto flex h-16 md:h-20 max-w-[1440px] items-center justify-between gap-6 px-6 lg:px-16">
        <a href="#" aria-label={`${BRAND.name} 홈`} className="flex items-center gap-3">
          <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="#e2c18b" aria-hidden="true">{Array.from({length:12},(_,i)=><path key={i} transform={"rotate("+i*30+" 24 24)"} d="M24 21Q14 11 24 2Q34 11 24 21Z"/>)}</svg>
          <span><span className="font-serif block text-lg md:text-xl font-semibold tracking-tight">{BRAND.name}</span><span className="mt-1 block text-[8px] tracking-[.27em] text-[#e2c18b]">POHANG FUNERAL GUIDE</span></span>
        </a>
        <nav aria-label="주 메뉴" className="hidden items-center gap-4 xl:flex">{navigation.map(([label, id]) => <a key={label} href={id.startsWith("/") ? id : "#"+id} className="text-[15px] font-medium transition-colors hover:text-[#e2c18b]">{label}</a>)}</nav>
        <a {...phoneLink} className="hidden items-center gap-2 text-[#e2c18b] text-base font-semibold md:flex"><Phone size={14} strokeWidth={1.25} />전화 상담 {BRAND.phoneLabel}</a>
        <button aria-label={menu ? "메뉴 닫기" : "메뉴 열기"} aria-expanded={menu} aria-controls="mobile-navigation" onClick={() => setMenu(!menu)} className="p-2 xl:hidden">{menu ? <X strokeWidth={1.25} /> : <Menu strokeWidth={1.25} />}</button>
      </div>
      {menu && <nav id="mobile-navigation" aria-label="모바일 메뉴" className="border-t border-slate-200 bg-[#131c26] max-h-[75svh] overflow-auto px-6 py-4 xl:hidden">{navigation.map(([label, id]) => <a key={label} href={id.startsWith("/") ? id : "#"+id} onClick={() => setMenu(false)} className="block py-3 text-sm">{label}</a>)}</nav>}
    </header>

<div className="flex flex-col">
    <section className="memorial relative isolate flex items-center overflow-hidden bg-[#0b0e12] text-white">
      <img alt="" fetchPriority="high" src="/memorial.webp" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="mx-auto w-full max-w-[1440px] px-6 lg:px-16">
        <p className="flex items-center gap-4 text-sm tracking-widest text-[#edd1a0]"><span className="h-px w-10 bg-current"/>포항 북구 · 남구 후불제 상조</p>
        <h1 className="my-6 font-serif text-[clamp(1.6rem,4vw,4rem)] leading-[1.48] tracking-[-.055em]">마지막 인사를 나누는 시간,<br/><span className="text-[#efd19b]">가족 곁에 머무실 수 있도록</span></h1>
        <p className="text-sm leading-7 text-stone-200 sm:text-lg">포항 장례식장 선택부터 발인까지,<br/>지금 필요한 절차와 비용을 함께 살펴드립니다.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a {...phoneLink} className="hidden items-center gap-3 bg-[#e2c18b] px-6 py-4 font-semibold text-[#111822] transition hover:bg-[#f4d9aa] md:flex"><Phone size={19} strokeWidth={1.25}/>상담 {BRAND.phoneLabel}</a>
          <a href="#estimate" className="flex items-center gap-6 border border-white/50 px-6 py-4 text-sm transition hover:bg-white/10">1분 예상 견적 <ArrowDown size={17} strokeWidth={1.25}/></a>
        </div>
      </div>
    </section>
    <section aria-label="상조 기본 가격 예시" className="price-panel w-full mx-auto max-w-[1280px] px-6 pt-16 lg:px-12">
      <p className="mb-4 text-sm">상조 기본 가격 예시 <span className="text-xs text-slate-600">· 시설료, 식대, 화장료, 장지 비용 별도</span></p>
      <div className="grid grid-cols-2 gap-px bg-stone-200 md:grid-cols-4">{plans.map((item,i)=>
        <a key={item.name} href="#estimate" onClick={()=>setPlan(i)} className="group bg-white p-4 transition hover:bg-[#f4ecdf] md:p-7">
          <span className="flex items-center justify-between text-sm">{item.name}<ArrowRight size={16} strokeWidth={1.25} className="transition group-hover:translate-x-1"/></span>
          <strong className="mt-2 block font-serif text-xl font-medium md:text-3xl">{money(item.price)}</strong>
        </a>)}</div>
    </section>
</div>

    <section id="estimate" className="mx-auto max-w-[1280px] px-6 pb-20 pt-14 lg:px-12">
      <Reveal><p className="eyebrow text-[10px] font-semibold tracking-[.25em] text-[#9b783d]">01 / TRANSPARENT PRICING</p><div className="mt-5 flex flex-wrap items-end justify-between gap-6"><div><h2 className="font-serif text-3xl leading-relaxed tracking-tight lg:text-[38px]">포항 가족장 비용과<br className="sm:hidden" /> 무빈소 장례 가격 계산</h2><p className="mt-5 max-w-2xl text-sm leading-7 text-[#64748B]">전화 상담 전, 원하시는 장례 형태를 선택해 보세요.<br />예상 서비스 비용과 포함 내역을 바로 확인하실 수 있습니다.</p></div><span className="border-b border-[#C5A059] pb-2 text-xs text-[#9b783d]">시설료와 식대는 별도</span></div></Reveal>
      <nav className="mt-6 flex flex-wrap gap-4 text-sm [&>a]:border-b [&>a]:border-[#b19464] [&>a]:pb-1"><a href="/cost/">포항 장례 가격 4종 비교</a><a href="/cost/family/">가족장 비용과 조문객별 견적</a><a href="/cost/no-room/">무빈소 장례 절차와 비용</a></nav>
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

    <div className="bg-white">
      {[
        { id:"services", title:"장례서비스", photo:"/tribute.jpg", alt:"흰 국화 꽃송이", intro:"장례를 준비할 때, 어디까지 포함되는지 먼저 살펴보세요.", rows:[
          ["고인 이송과 빈소 준비","현재 계신 곳에서 장례식장까지 운구 비용과 안치실 사용료를 확인하세요. 빈소는 예상 조문객 수에 맞춰 비교하세요."],
          ["장례지도사와 의전 도우미","입관부터 발인까지 지도사가 함께하는 시간과 접객 도우미 인원, 연장 요금을 확인하세요."],
          ["입관 용품과 발인 차량","관과 수의의 재질, 고인 전용 리무진과 유가족 버스의 포함 여부를 살펴보세요. 화장장에서 장지까지의 거리도 견적에 넣어 달라고 요청하세요."],
          ["화장 예약과 장례 후 정리","화장 예약 담당자와 필요한 서류를 확인하세요. 유품 정리나 개장·이장 상담이 필요하면 별도 비용을 문의하세요."]], links:[["상품별 포함 내역","/cost/"],["장례 절차 보기","/funeral-guide/"]]},
        { id:"resting-place", title:"장지 안내", photo:"/grove.jpg", alt:"햇살이 비치는 숲길", intro:"포항에서 출발하는 시간과 가족이 다시 찾아뵐 길을 함께 고려하세요.", rows:[
          ["봉안당 · 납골당","유골함을 안치할 공간을 고를 때 개인단과 부부단의 차이, 안치 기간, 갱신 방법과 관리비를 비교하세요."],
          ["자연장 · 수목장","나무나 잔디 주변에 모시는 방식입니다. 개별 추모 표식, 공동 구역 여부와 주차장에서 걸어가는 거리를 살펴보세요."],
          ["매장 · 가족묘","기존 선산이나 공원묘지를 고려한다면 관리 주체에 안장 가능 여부와 준비 서류를 문의하세요. 묘역 조성비와 이후 관리비도 따로 확인하세요."],
          ["포항에서 장지까지","우현·구룡포 화장장 이용 시 화장 종료 예상 시각을 확인한 뒤 장지 도착 시간을 조율하세요. 장지 사용료는 상조 예시 가격과 별도입니다."]],links:[["포항 화장장 찾기","/crematoria/"],["장사시설 검색 · e하늘","https://www.15774129.go.kr/"]]}
      ].map(({id,title,photo,alt,intro,rows,links},index)=>
        <section key={id} id={id} className="border-t border-stone-200 even:bg-[#f8f7f4]">
          <Reveal className="mx-auto grid max-w-[1280px] items-center gap-8 px-6 py-14 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:py-24">
            <div className={index ? "lg:order-last" : ""}>
              <img src={photo} alt={alt} loading="lazy" className="aspect-[2/1] w-full object-cover saturate-75 lg:aspect-[6/5]"/>
            </div>
            <div className="break-keep">
              <p className="text-xs tracking-[.22em] text-[#89652d]">{index ? "RESTING PLACE" : "FUNERAL SERVICE"}</p>
              <h2 className="mt-3 font-serif text-4xl">{title}</h2>
              <p className="my-6 leading-7 text-slate-600">{intro}</p>
              {rows.map(([label,body],i)=><details key={label} open={i===0} className="group border-t border-stone-300">
                <summary className="flex items-center justify-between py-4 font-semibold">{label}<ChevronDown size={18} strokeWidth={1.25} className="transition group-open:rotate-180"/></summary>
                <p className="pb-5 text-sm leading-7 text-slate-600">{body}</p>
              </details>)}
              <div className="mt-5 flex flex-wrap gap-5 text-sm">{links.map(([label,url])=><a key={url} href={url} className="border-b border-[#c5a059] pb-1">{label} ↗</a>)}</div>
            </div>
          </Reveal>
        </section>)}
    </div>
    <nav aria-label="장례 준비 안내" className="bg-[#131c26] text-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 py-3 md:grid-cols-4 lg:px-8">
        {[
          {Icon:BookOpen,label:"장례 절차 안내",href:"/funeral-guide/"},
          {Icon:ScrollText,label:"빈소 현황 · 부고",href:"/funeral-homes/board/"},
          {Icon:MapPin,label:"장례식장 찾기",href:"/funeral-homes/"},
          {Icon:Flame,label:"화장장 찾기",href:"/crematoria/"}
        ].map(({Icon,label,href})=><a key={href} href={href} className="group flex items-center justify-center gap-3 border-white/10 py-4 text-sm transition hover:bg-white/5 even:border-l md:py-6 md:text-base md:[&+a]:border-l">
          <Icon className="text-[#e2c18b]" size={24} strokeWidth={1.25}/>{label}<ArrowUpRight className="ml-4 hidden text-white/50 transition group-hover:-translate-y-1 lg:block" size={17} strokeWidth={1.25}/>
        </a>)}
      </div>
    </nav>
    <section id="network" className="bg-white px-6 py-24 lg:px-12 lg:py-32"><div className="mx-auto max-w-[1184px]"><Reveal><div className="flex items-center gap-3 text-[10px] font-semibold tracking-[.25em] text-[#9b783d]"><span>02 / LOCAL KNOWLEDGE</span><span className="h-px w-12 bg-[#C5A059]" /></div><h2 className="font-serif mt-5 text-3xl leading-relaxed tracking-tight lg:text-[38px]">포항 장례식장 위치와 시설 비용 확인</h2><p className="mt-5 text-sm leading-7 text-[#64748B]">포항 지역 주요 장례식장의 위치와 이용 전 확인할 사항을 안내합니다.<br />시설별 빈소 현황·이용 요금은 해당 장례식장에 확인이 필요합니다.</p></Reveal>
      <Reveal className="mt-12 grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">{halls.filter((h,i)=>i<6 || h.slug==="city").map((item, i) => <article key={item.name} className={`border transition-colors ${hall === i ? "border-[#C5A059] bg-[#F8F7F4]" : "border-[#E2E8F0]"}`}><button type="button" aria-expanded={hall === i} aria-controls={`hall-${i}`} onClick={() => setHall(hall === i ? null : i)} className="w-full p-6 text-left"><span className="flex items-center justify-between"><span className="flex items-center gap-2 text-[11px] text-[#64748B]"><MapPin size={14} strokeWidth={1.25} />{item.area}</span><span className="text-[10px] text-slate-400">0{i + 1}</span></span><span className="mt-7 block text-base font-medium tracking-tight">{item.name}</span><span className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-[11px] text-[#64748B]">이용 전 확인 사항<ChevronDown size={15} strokeWidth={1.25} className={`transition-transform ${hall === i ? "rotate-180" : ""}`} /></span></button><div className="px-5 pb-4"><Directions hall={item}/></div>{hall === i && <div id={`hall-${i}`} className="px-6 pb-6"><p className="text-xs leading-6 text-[#64748B]">{item.address} · 빈소 현황과 이용료는 시설에 문의하세요.</p><a className="mt-3 block text-sm underline" href={"/funeral-homes/"+item.slug+"/"}>상세 안내 및 전화 연결</a><a href={venueMap(item)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs text-[#9b783d]">지도에서 위치 확인<ArrowUpRight size={13} strokeWidth={1.25} /></a></div>}</article>)}</Reveal><p className="mt-5 text-[10px] leading-5 text-[#64748B]">지역 안내용 목록입니다. 공식 제휴·빈소 확보를 의미하지 않으며, 방문 전 시설에 운영 여부를 확인해 주세요.</p><a className="action mt-5" href="/funeral-homes/">포항 장례식장 11곳 주소와 대표전화</a>
    </div></section>

    <section id="philosophy" className="mx-auto max-w-3xl px-6 py-16"><h2 className="font-serif text-2xl">계약 전에 확인할 세 가지</h2><p className="mt-5 leading-8">차량 기본 거리와 초과 요금, 도우미 근무 시간, 장례식장에 직접 낼 비용을 나눠서 문의하세요. 최종 금액과 포함 내역은 서면 견적으로 확인하세요.</p></section>

    <section id="guide" className="bg-white px-6 py-10 text-center"><a href="/funeral-guide/#checklist" className="underline">임종 전 가족이 함께 확인할 장례 준비 목록</a></section>

    <section id="contact" className="bg-[#17212d] text-white px-6 py-20"><Reveal className="mx-auto flex max-w-[1184px] flex-col justify-between gap-8 md:flex-row md:items-center"><div><p className="font-serif text-2xl leading-relaxed">상담만 받으셔도 괜찮습니다.</p><p className="mt-3 text-sm text-[#d2dae3]">지금 필요한 절차부터 차분하게 안내해 드립니다.</p></div><a {...phoneLink} className="flex items-center gap-4 text-[#e2c18b] text-2xl md:text-4xl font-medium tracking-tight"><Phone size={24} strokeWidth={1.25} className="text-[#e2c18b]" />{BRAND.phoneLabel}<ArrowUpRight size={20} strokeWidth={1.25} /></a></Reveal></section>

    <footer className="bg-[#0c121a] px-6 pb-36 pt-16 text-slate-300 md:pb-36"><div className="mx-auto max-w-[1184px]"><p className="font-serif text-lg text-white">{BRAND.name} · 경상북도 포항시</p><nav className="my-6 flex flex-wrap gap-5 text-sm">{navigation.map(([label,id])=><a key={id} href={id.startsWith("/")?id:"#"+id}>{label}</a>)}</nav><p className="text-sm">이 사이트는 장례 비용 비교를 위한 안내 페이지입니다. 실제 계약 전 제공 업체와 요금 및 서비스 범위를 확인하세요.</p><details className="mt-6 text-sm"><summary>개인정보 처리 안내</summary><p className="mt-3">견적은 기기에서 계산됩니다. 전화 버튼은 기기의 전화 앱을 열며, 이 페이지는 통화 내용이나 전화번호를 수집하지 않습니다. 문의 {BRAND.phoneLabel}</p></details></div></footer>

    {heroVisible && <a {...phoneLink} className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-xl bg-[#ffa544] px-4 py-5 text-[#241c15] shadow-lg xl:flex">
      <Phone size={26} strokeWidth={1.25}/> <strong>전화 상담</strong><span className="text-sm font-semibold">{BRAND.phoneLabel}</span>
    </a>}
    <aside aria-label="빠른 상담" className="fixed inset-x-0 bottom-0 z-50 hidden bg-[#101010] text-white md:block">
      <div className="mx-auto flex h-[88px] max-w-[1160px] items-center justify-center gap-4 px-6 lg:gap-7">
        <span className="shrink-0 font-serif text-xl text-[#e9c387] lg:text-2xl">상담하기</span>
        <select aria-label="상담 장례 형태" className="min-w-0 flex-1 bg-white px-3 py-3 text-sm text-slate-900" value={plan} onChange={e=>setPlan(Number(e.target.value))}>
          {plans.map((item,i)=><option key={item.name} value={i}>{item.name} · {money(item.price)} 예시</option>)}
        </select>
        <select aria-label="상담 조문객 수" className="min-w-0 flex-1 bg-white px-3 py-3 text-sm text-slate-900" value={guest} onChange={e=>setGuest(Number(e.target.value))}>
          {guests.map((item,i)=><option key={item.name} value={i}>조문객 {item.name}</option>)}
        </select>
        <a href="#estimate" className="shrink-0 border border-white/50 px-4 py-3 text-sm">견적 보기</a>
        <a {...phoneLink} className="shrink-0 bg-[#e9c387] px-4 py-3 text-sm font-bold text-black">전화 {BRAND.phoneLabel}</a>
      </div>
    </aside>
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#d9d5cb] md:hidden"><p className="bg-[#F8F7F4] px-3 py-2 text-center text-[10px] text-[#64748B]">상담만 받으셔도 괜찮습니다. 절차부터 안내해 드립니다.</p><div className="grid grid-cols-[.8fr_1.2fr] bg-[#0F172A] pb-[env(safe-area-inset-bottom)]"><a href="#estimate" className="flex items-center justify-center py-5 text-xs text-white">견적 계산기</a><a {...phoneLink} className="flex items-center justify-center gap-2 bg-[#e2c18b] py-5 text-[13px] font-semibold text-[#0F172A]"><Phone size={16} strokeWidth={1.25} />전화 {BRAND.phoneLabel}</a></div></div>
    {notice && <div role="status" className="fixed inset-x-4 top-32 z-[60] mx-auto flex max-w-md items-start gap-4 border border-[#C5A059] bg-[#F8F7F4] p-5 shadow-lg"><div><p className="text-sm font-semibold">실제 상담 번호를 등록해 주세요</p><p className="mt-2 text-xs leading-6 text-[#64748B]">현재는 브랜드 시안으로, 상담 전화번호가 아직 등록되지 않았습니다. 실제 운영 시 전화 상담을 이용하실 수 있습니다.</p></div><button type="button" aria-label="안내 닫기" onClick={() => setNotice(false)} className="shrink-0 p-1"><X size={17} strokeWidth={1.25} /></button></div>}
  </main>;
}
