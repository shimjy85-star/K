"use client";
import {useState} from "react";
import {QRCodeSVG} from "qrcode.react";
import {directions} from "../lib/directions";

export function Directions({hall,compact=false}:{compact?:boolean;hall:{slug:string;name:string;address:string}}){
  const [hint,setHint]=useState("");
  const maps=directions(hall);
  const selected=maps.find(m=>m.id===hint);
  return <div className="relative max-w-full" role="group" aria-label={hall.name+" 길찾기"}>
    <div className={compact?"flex":"flex gap-1"}>
      {maps.map(m=><a key={m.id} href={m.web} target="_blank" rel="noopener noreferrer"
        aria-label={hall.name+" "+m.label+" 길찾기"}
        title={m.label+" 길찾기"} className={(compact?"min-h-11 w-9 sm:w-11 ":"min-h-14 min-w-14 ")+"flex flex-col items-center justify-center gap-1 rounded-sm py-1 text-[11px] font-medium leading-4 text-slate-700 hover:bg-slate-100"}
        onClick={e=>{
          if(e.ctrlKey||e.metaKey||e.shiftKey)return;
          const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
          if(mobile){
            e.preventDefault();
            setHint(m.id);
            window.location.href=m.app;
          }else if(m.id==="tmap"){
            e.preventDefault();
            setHint(hint==="qr"?"":"qr");
          }
        }}>
        <img width="32" height="32" alt="" src={"/"+m.id+"-map.jpg"} className={compact?"size-7 rounded-md ring-1 ring-black/10 sm:size-8":"rounded-lg ring-1 ring-black/5"}/>
        {!compact && m.label}
      </a>)}
    </div>
    {hint&&<div className={(compact?"absolute -right-12 top-full z-20 w-56 shadow-lg ":"")+"mt-2 max-w-64 border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-700"}>
      <button type="button" className="float-right px-2 underline" onClick={()=>setHint("")}>닫기</button>
      {hint==="qr"?<>
        <strong>휴대폰으로 티맵 열기</strong>
        <QRCodeSVG value={maps[1].web} size={156} marginSize={4} className="mx-auto my-2"/>
        휴대폰 카메라로 스캔한 뒤 티맵 아이콘을 누르세요.
      </>:selected&&<>
        <p>앱이 열리지 않나요?</p>
        {selected.id==="tmap"?<p>티맵에서 아래 주소를 검색하세요.</p>:<a className="underline" href={selected.web} target="_blank" rel="noreferrer">{selected.label} 웹에서 길찾기 ↗</a>}
      </>}
      <p className="mt-1 select-all">{hall.address}</p>
    </div>}
  </div>;
}
