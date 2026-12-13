"use client";
import {useState} from "react";
import {ExternalLink, Maximize2, Minimize2, Phone, RefreshCw, MapPin} from "lucide-react";
import {notices} from "../../../lib/notice-sources";
import {Directions} from "../../../components/directions";

function Panel({item,index}:{item:typeof notices[number];index:number}){
  const [version,reload]=useState(0);
  const [large,expand]=useState(false);
  const {slug,name,url,kind,area,address,phone,embed}=item;
  return <article id={slug} className={"min-w-0 scroll-mt-4 border border-slate-200 bg-white target:border-[#b28b45] "+(large?"lg:col-span-2":"")}>
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
      <div>
        <p className="text-xs font-semibold text-[#866326]">0{index+1}　{area} · {kind}</p>
        <h2 className="mt-1 break-keep text-lg font-semibold tracking-tight">{name}</h2>
      </div>
      <Directions hall={item}/>
      </div>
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
        <iframe key={version} title={name+" "+kind} src={url} loading={index<2?"eager":"lazy"} referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          className={large?"h-full w-full border-0":"h-full w-full border-0 sm:h-[160%] sm:w-[160%] sm:origin-top-left sm:scale-[0.625]"}/>
      </div>
    </> : <div className="flex min-h-[300px] flex-col items-start justify-center bg-[#f5f3ed] p-7 sm:min-h-[525px] sm:p-10">
      <p className="font-serif text-2xl">포항의료원 빈소 이용 현황</p>
      <p className="my-4 text-sm leading-6 text-slate-600">의료원은 외부 화면 표시를 제한합니다. 새 창에서 빈소와 발인 일정을 확인하세요.</p>
      <a href={url} target="_blank" rel="noopener noreferrer" className="action">의료원에서 부고 확인 ↗</a>
      <a href="/cost/#facility-cost" className="mt-6 text-sm underline">일반실·VIP실·특실 사용료 계산</a>
    </div>}
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 text-sm">
      <a className="flex items-center gap-1" href={"/funeral-homes/"+slug+"/"}><MapPin size={16} strokeWidth={1.25}/>{address}</a>
      <a href={"tel:"+phone} className="flex items-center gap-2 font-semibold"><Phone size={16} strokeWidth={1.25}/>{phone}</a>
    </footer>
  </article>;
}

export default function Board(){
  return <div className="mx-auto max-w-[1580px] px-4 sm:px-8">
    <nav id="top" aria-label="장례식장 바로가기" className="my-5 grid grid-cols-3 gap-1.5 md:grid-cols-7">
      {notices.map(n=><a key={n.slug} href={"#"+n.slug} className="flex min-h-12 items-center justify-center border border-slate-200 bg-white text-sm hover:border-[#b28b45]">{n.label}</a>)}
    </nav>
    <div className="grid items-start gap-5 lg:grid-cols-2">{notices.map((item,index)=><Panel key={item.slug} item={item} index={index}/>)}</div>
    <a className="mt-6 inline-block underline" href="#top">시설 목록으로 돌아가기 ↑</a>
  </div>;
}
