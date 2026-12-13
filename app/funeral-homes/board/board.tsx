"use client";
import {useEffect, useState} from "react";
import {ChevronDown, ExternalLink, Maximize2, Minimize2, Phone, RefreshCw, MapPin} from "lucide-react";
import {notices} from "../../../lib/notice-sources";
import {Directions} from "../../../components/directions";

function Panel({item,index}:{item:typeof notices[number];index:number}){
  const [version,reload]=useState(0);
  const [large,expand]=useState(false);
  const {slug,name,url,kind,area,address,phone,embed}=item;
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    function openLinkedHall(){
      if(location.hash !== "#"+slug) return;
      setOpen(true);
      requestAnimationFrame(()=>document.getElementById(slug)?.scrollIntoView());
    }
    openLinkedHall();
    window.addEventListener("hashchange",openLinkedHall);
    return ()=>window.removeEventListener("hashchange",openLinkedHall);
  },[slug]);

  return <article id={slug} className="scroll-mt-4 border border-slate-200 bg-white">
    <div className="relative">
    <h2>
      <button type="button" aria-expanded={open} aria-controls={slug+"-panel"}
        onClick={()=>{setOpen(!open);expand(false)}}
        className={"flex w-full items-center justify-between gap-1 px-2 py-4 text-left sm:px-6 "+(open?"bg-[#14243a] text-white":"hover:bg-stone-50")}>
        <span className="min-w-0 pr-[112px] sm:pr-36">
          <span className={"block text-xs "+(open?"text-[#e4c68c]":"text-[#866326]")}>0{index+1}　{area} · {kind}</span>
          <span className="mt-1 block break-keep text-sm font-semibold tracking-tight sm:text-lg">{name}</span>
        </span>
        <span className="flex w-14 shrink-0 items-center justify-end text-xs sm:w-16 sm:text-sm">
          {open?"접기":"펼치기"}<ChevronDown size={18} strokeWidth={1.25} className={open?"rotate-180":""}/>
        </span>
      </button>
    </h2>
      <div className="absolute right-16 top-1/2 -translate-y-1/2 focus-within:z-10 sm:right-24">
        <Directions hall={item} compact/>
      </div>
    </div>
    <div id={slug+"-panel"} hidden={!open}>
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 bg-[#14243a] px-4 text-sm text-white">
        {embed?"원본 열기":"빈소 현황 열기"}<ExternalLink size={16} strokeWidth={1.25}/>
      </a>
    </div>
    {embed ? <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-slate-200 bg-slate-50 px-4 text-xs text-slate-600">
        <span>표시되지 않으면 원본을 열어주세요.</span>
        <div className="flex gap-4">
          <button className="flex min-h-11 items-center gap-1" onClick={()=>reload(v=>v+1)} aria-label={name+" 새로고침"}><RefreshCw size={15} strokeWidth={1.25}/>새로고침</button>
          <button className="flex min-h-11 items-center gap-1" aria-pressed={large} onClick={()=>{expand(!large);requestAnimationFrame(()=>document.getElementById(slug)?.scrollIntoView())}}>
            {large?<Minimize2 size={16} strokeWidth={1.25}/>:<Maximize2 size={16} strokeWidth={1.25}/>}{large?"축소":"확대"}
          </button>
        </div>
      </div>
      <div className={large?"h-[76dvh]":"overflow-hidden h-[420px] sm:h-[480px]"}>
        {open && <iframe key={version} title={name+" "+kind} src={url}  referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          className={large?"h-full w-full border-0":"h-full w-full border-0 sm:h-[160%] sm:w-[160%] sm:origin-top-left sm:scale-[0.625]"}/>}
      </div>
    </> : <div className="flex flex-col items-start justify-center bg-[#f5f3ed] p-7 sm:p-10">
      <p className="font-serif text-2xl">포항의료원 빈소 이용 현황</p>
      <p className="my-4 text-sm leading-6 text-slate-600">의료원은 외부 화면 표시를 제한합니다. 새 창에서 빈소와 발인 일정을 확인하세요.</p>
      <a href={url} target="_blank" rel="noopener noreferrer" className="action">의료원에서 부고 확인 ↗</a>
      <a href="/cost/#facility-cost" className="mt-6 text-sm underline">일반실·VIP실·특실 사용료 계산</a>
    </div>}
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 text-sm">
      <a className="flex items-center gap-1" href={"/funeral-homes/"+slug+"/"}><MapPin size={16} strokeWidth={1.25}/>{address}</a>
      <a href={"tel:"+phone} className="flex items-center gap-2 font-semibold"><Phone size={16} strokeWidth={1.25}/>{phone}</a>
    </footer>
    <button type="button" className="w-full border-t border-slate-200 py-3 text-sm" onClick={()=>{
      setOpen(false);expand(false);
      const row=document.getElementById(slug);
      row?.querySelector("button")?.focus({preventScroll:true});
      row?.scrollIntoView();
    }}>{name} 접기 ↑</button>
    </div>
  </article>;
}

export default function Board(){
  return <div id="top" className="mx-auto max-w-5xl px-4 pt-6 sm:px-8">
    <p className="mb-4 text-sm text-slate-600">장례식장 이름을 누르면 빈소 안내가 열립니다. 다시 누르면 접힙니다.</p>
    <div className="grid gap-2">{notices.map((item,index)=><Panel key={item.slug} item={item} index={index}/>)}</div>
    <a className="mt-6 inline-block underline" href="#top">시설 목록으로 돌아가기 ↑</a>
  </div>;
}
