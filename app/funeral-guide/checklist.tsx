"use client";
import { useState } from "react";

const tasks = [
  "병원에서 연락받을 가족과 예비 연락처 정하기",
  "영정사진 후보와 가족이 원하는 예식 확인하기",
  "조문을 받을지, 빈소 없이 가족끼리 모일지 결정하기",
  "장례식장에 안치 가능 시간과 이송 비용 문의하기",
  "상조 견적에서 시설료와 음식값이 별도인지 확인하기",
  "발인 시각과 장소가 정해지면 가족에게 부고 내용 확인받기",
];

export function Checklist() {
  const [done, setDone] = useState<number[]>([]);
  return <section id="checklist" className="my-8 scroll-mt-5 border border-slate-200 bg-white p-5 md:p-7">
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-serif text-xl">가족이 함께 확인할 장례 준비 목록</h2>
      <span role="status" className="whitespace-nowrap text-sm">{done.length} / {tasks.length} 완료</span>
    </div>
    <div className="my-4 h-1 bg-slate-100"><div className="h-full bg-[#C5A059]" style={{width:done.length/tasks.length*100+"%"}} /></div>
    {tasks.map((task,i)=><label key={task} className="flex cursor-pointer items-start gap-3 border-b border-slate-100 py-3 leading-6">
      <input type="checkbox" className="mt-1 size-4 shrink-0 accent-[#0F172A]" checked={done.includes(i)}
        onChange={()=>setDone(items=>items.includes(i)?items.filter(n=>n!==i):[...items,i])} />
      {task}
    </label>)}
    <p className="mt-4 text-sm text-slate-600">체크한 내용은 새로고침하거나 페이지를 나가면 초기화됩니다.</p>
  </section>;
}
