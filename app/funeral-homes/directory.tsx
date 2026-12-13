"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, MapPin, Phone, Search } from "lucide-react";
import { halls, venueMap } from "../../lib/halls";
import { crematoria } from "../../lib/crematoria";
import { Directions } from "../../components/directions";

export default function Directory({cremation=false}:{cremation?:boolean}) {
  const type=cremation?"화장장":"장례식장";
  const base=cremation?"/crematoria/":"/funeral-homes/";
  const [area, setArea] = useState("전체");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const sync = () => {
      const district = ["북구","남구"].find(a => location.hash === "#"+encodeURIComponent(a));
      setArea(district ?? "전체");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const choose = (district:string) => {
    const url = new URL(location.href);
    url.hash = district === "전체" ? "" : district;
    if (url.href !== location.href) history.pushState(null, "", url);
    setArea(district);
  };
  const normalize = (s:string) => s.replace(/\s|전문/g,"").toLowerCase().replace("화장터","화장장").replace("e요양병원","e병원").replace("이요양병원","e병원");
  const words = query.trim().split(/\s+/).map(normalize);
  const results = (cremation?crematoria:halls).filter(h => {
    if (area !== "전체" && h.area !== area) return false;
    const text = normalize("포항" + h.name + h.address + ("alias" in h && "district" in h ? h.alias + " " + h.district : ""));
    return words.every(word => text.includes(word) ||
      text.replace(/병원/g, "").includes(word) ||
      (word.length > 3 && word.endsWith("장례식장") && text.includes(word.slice(0,-4))));
  });
  return <>
    <div className="relative -mt-8 flex flex-wrap items-center gap-3 border border-slate-200 bg-white p-3 shadow-lg shadow-slate-900/5">
      <label className="flex min-w-0 grow items-center gap-3 px-2">
        <Search size={20} strokeWidth={1.25} />
        <input type="search" className="min-w-0 grow py-2" aria-label="시설명 또는 주소 검색" placeholder={type+" 이름 또는 주소 검색"} value={query} onChange={e=>setQuery(e.target.value)} />
      </label>
      <div className="flex w-full bg-slate-100 p-1 sm:w-auto">
        {["전체","북구","남구"].map(a=><button id={a} key={a} aria-pressed={area===a} onClick={()=>choose(a)}
          className="flex-1 whitespace-nowrap px-5 py-2 text-sm aria-pressed:bg-[#14243a] aria-pressed:text-white">{a}</button>)}
      </div>
    </div>
    <p role="status" className="my-5 text-sm text-slate-600">{area} · {results.length}곳</p>
    {!results.length && <div className="border border-slate-200 bg-white p-8 text-center">
      <p className="mb-4">일치하는 시설이 없습니다. 지역을 바꾸거나 이름 일부로 검색해 보세요.</p>
      <button className="action" onClick={()=>{setQuery("");choose("전체");}}>검색 초기화</button>
    </div>}
    <div className={"grid gap-4 md:grid-cols-2 "+(cremation?"":"lg:grid-cols-3")}>
      {results.map(h=><article key={h.slug} className="flex flex-col border border-[#dedfdc] bg-white p-5 transition hover:border-[#ba9756] hover:shadow-md">
        <a className="grow" href={base+h.slug+"/"}>
          <div className="flex items-center justify-between text-sm text-[#886329]">{h.area}<ArrowUpRight size={19} strokeWidth={1.25}/></div>
          <h2 className="mt-3 break-keep text-lg font-semibold tracking-tight">{h.name}</h2>
          <p className="mt-2 text-sm text-slate-500">{h.address}</p>
        </a>
        <div className="my-3"><Directions hall={h}/></div>
        <div className="flex gap-2 text-sm">
          <a className="flex min-h-12 grow items-center justify-center gap-2 bg-[#14243a] text-white" href={"tel:"+h.phone}><Phone size={15} strokeWidth={1.25}/>{h.phone}</a>
          <a className="flex items-center gap-1 border border-slate-300 px-3" href={venueMap(h)}><MapPin size={16} strokeWidth={1.25}/>지도</a>
        </div>
      </article>)}
    </div>
  </>;
}
