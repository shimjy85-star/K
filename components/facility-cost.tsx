"use client";

import { useState } from "react";

const won = (value: number) => value.toLocaleString("ko-KR") + "원";
const rooms = [
  {name:"일반실 106㎡", price:16000},
  {name:"VIP실 258㎡", price:36000},
  {name:"특실 281㎡", price:39000},
];

export function FacilityCost() {
  const [room, setRoom] = useState(0);
  const [hours, setHours] = useState(["40", "40"]);
  const valid = hours.every(v => /^\d{1,3}$/.test(v));
  const prices = [rooms[room].price, 2000];
  const fees = prices.map((price, i) => price * Number(hours[i]));
  return <section id="facility-cost" className="my-8 scroll-mt-5 border border-slate-200 bg-white p-5 md:p-7">
    <h2 className="font-serif text-xl">포항의료원 빈소·안치실 비용 계산</h2>
    <p className="my-3 text-sm leading-6">일반실과 안치실을 각각 40시간 사용하면 빈소 64만 원과 안치료 8만 원을 합해 72만 원입니다. 두 시설의 사용 시간이 다르면 각각 바꿔 보세요.</p>
    <label className="mb-4 block text-sm">빈소 유형
      <select className="field mt-2" value={room} onChange={e=>setRoom(Number(e.target.value))}>
        {rooms.map((r,i)=><option key={r.name} value={i}>{r.name} · 시간당 {won(r.price)}</option>)}
      </select>
    </label>
    {[rooms[room].name, "안치실"].map((label,i)=>
      <label key={label} className="flex flex-wrap items-center justify-between gap-2 border-t py-4">
        <span>{label}<span className="block text-sm text-slate-600">시간당 {won(prices[i])}</span></span>
        <span><input className="mr-2 w-20 border border-slate-300 p-2 text-right" inputMode="numeric" maxLength={3}
          aria-label={label+" 사용 시간"} value={hours[i]} onChange={e=>{
            const v=e.target.value;
            if (/^\d{0,3}$/.test(v)) setHours(hours.map((h,j)=>i===j?v:h));
          }}/>시간</span>
      </label>)}
    <div role="status" className="bg-[#0F172A] p-4 text-white">
      {valid ? <>시설 2항목 소계 <strong className="ml-2 text-xl text-[#e4c68c]">{won(fees[0]+fees[1])}</strong></> : "사용 시간을 모두 입력하세요."}
    </div>
    <p className="mt-4 text-sm leading-6">상조 비용, 염실 사용료, 식대, 화장료 등은 포함하지 않았습니다. 시간당 단가를 곱한 예시로, 실제 요율과 정산 기준은 시설에 확인하세요.</p>
    <a className="mt-3 inline-block text-sm underline" href="https://pmc.or.kr/front/funeral/guide2.do">출처 · 경상북도포항의료원 장례식장 이용료 안내</a>
  </section>;
}
