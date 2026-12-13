"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Plus, X } from "lucide-react";

const services = [
  ["고인 이송", "고인을 모실 장례식장이 정해지면 안치실 이용 가능 여부부터 확인하세요. 세 상품 모두 관내 운구가 포함된 예시입니다. 출발지와 도착지를 알려 주시면 관외 이동 여부를 확인할 수 있습니다.", "장례식장 찾기", "/funeral-homes/"],
  ["고인 전용 리무진", "일반형과 절약형은 리무진과 영구버스 중 한 대를 선택합니다. 리무진은 첫 화장장까지 운행하며 도로비는 별도입니다. 이후 장지로 이동할 차량도 미리 정해 두세요.", "상품별 차량 비교", "/cost/"],
  ["유가족 영구버스", "유가족이 함께 이동하실 때는 탑승 인원과 경유지를 먼저 정하세요. 일반형·절약형에서 버스를 선택하면 리무진은 별도입니다. 귀가 경로와 추가 운행 비용도 확인하세요.", "차량 포함 내역", "/cost/"],
  ["장례지도사 의전", "세 상품 모두 장례지도사 1명이 3일간 진행하고 입관지도사 1명이 입관을 돕는 구성입니다. 가족이 원하는 종교 예식과 입관 참관 인원을 미리 말씀해 주세요.", "장례 절차 살펴보기", "/funeral-guide/"],
  ["빈소 접객 지원", "일반형에는 장례관리사 3명이 각 10시간씩 포함됩니다. 조문이 몰리는 저녁 시간에 맞춰 근무 시간을 협의하세요. 절약형은 접객 인력 비용을 따로 확인해 주세요.", "인력 구성 비교", "/cost/"],
  ["빈소 예약과 이용료", "빈소 현황에서 해당 장례식장을 찾아 전화로 입실 가능한 시간을 확인하세요. 빈소와 접객실 요금, 할인 대상과 증빙 서류는 시설마다 다를 수 있습니다.", "포항 빈소 현황 보기", "/funeral-homes/board/"],
  ["화장 후 장지 안내", "봉안당이나 자연장지를 정하셨다면 화장 종료 예정 시각과 장지 접수 마감 시간을 비교하세요. 이동 거리와 안치 비용, 관리비도 함께 확인하세요.", "장지별 확인 사항", "#resting-place"],
  ["화장 예약과 행정 절차", "발인 시각을 정하기 전에 화장 예약 회차와 필요한 서류를 확인하세요. 국립묘지 안장을 희망하시면 해당 기관에 대상 여부와 신청 절차를 먼저 문의하세요.", "포항 화장장 예약 안내", "/crematoria/"],
] as const;

function ServiceCard({index}:{index:number}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const [title,body,label,href] = services[index];
  const photo = {
    backgroundImage: "url(/services.webp)",
    backgroundSize: "400% 200%",
    backgroundPosition: ((index % 4) * 100 / 3) + "% " + (index < 4 ? "0%" : "100%"),
  };

  return <motion.div initial={reduced ? false : {opacity:0,y:20}}
    whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.1}}
    transition={{duration:reduced ? 0 : 0.8, ease:"easeOut",delay:reduced ? 0 : (index%4)*0.08}}>
    <button type="button" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}
      className="group relative isolate grid aspect-square w-full place-items-center overflow-hidden bg-slate-900 text-white">
      <span aria-hidden="true" style={photo} className="absolute inset-0 -z-20 scale-[1.015] motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110"/>
      <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(6,12,21,.06),rgba(6,12,21,.52)_50%,rgba(6,12,21,.85))]"/>
      <span className="break-keep px-2 text-base font-semibold tracking-tight drop-shadow-md sm:text-xl xl:text-2xl">{title}</span>
      <Plus aria-hidden="true" strokeWidth={1.25} className="absolute bottom-3 right-3 size-5 text-[#f3d49d] motion-safe:transition-transform motion-safe:group-hover:rotate-90 sm:bottom-5 sm:right-5"/>
    </button>
    <dialog ref={dialog} aria-labelledby={"service-"+index} className="fixed inset-0 m-auto max-h-[82dvh] w-[90vw] max-w-md overflow-auto bg-white p-0 text-slate-800 shadow-xl backdrop:bg-black/65"
      onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}>
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <h3 id={"service-"+index} className="font-serif text-xl">{title}</h3>
          <button type="button" aria-label="닫기" className="p-2" onClick={()=>dialog.current?.close()}><X strokeWidth={1.25}/></button>
        </div>
        <p className="my-5 break-keep leading-8">{body}</p>
        <a href={href} onClick={()=>dialog.current?.close()} className="inline-flex items-center gap-3 border-b border-[#bd9855] py-2 text-sm">{label}<ArrowUpRight size={16} strokeWidth={1.25}/></a>
      </div>
    </dialog>
  </motion.div>;
}

export default function ServiceGallery(){
  return <section id="services" className="bg-white px-4 py-14 sm:px-8 lg:py-20">
    <div className="mx-auto max-w-[1320px]">
      <p className="text-xs tracking-[.22em] text-[#89652d]">FUNERAL SERVICES</p>
      <h2 className="mt-3 font-serif text-3xl lg:text-4xl">포항 장례서비스 안내</h2>
      <p className="mb-7 mt-4 text-sm text-slate-600">사진을 누르면 상품별 지원 범위와 준비할 사항을 확인할 수 있습니다.</p>
      <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
        {services.map(([title],index)=><ServiceCard key={title} index={index}/>)}
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-500">사진은 이해를 돕기 위해 AI로 제작한 예시입니다. 실제 차량과 시설, 인력 및 제공 조건은 계약 전에 확인해 주세요.</p>
    </div>
  </section>;
}
