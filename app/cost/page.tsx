import { plans } from "../../lib/plans";
import { FacilityCost } from "../../components/facility-cost";
import { GuideCall } from "../funeral-guide/phone";

const title = "포항 후불제 상조 가격 비교 | 장례 비용 계산";
const description = "포항 후불제 상조 4종 가격 예시를 비교하고 포항의료원 일반실과 안치실 이용 시간을 입력해 시설 비용을 계산하세요.";
export const metadata = {
  title:{absolute:title}, description, openGraph: { title, description, locale: "ko_KR" },
  ...(process.env.SITE_URL && {alternates: {canonical: new URL("/cost/", process.env.SITE_URL).href}}),
};

export default function Prices() {
  return <main className="mx-auto max-w-3xl px-5 py-8 leading-7">
    <a className="text-sm underline" href="/">포항 장례 비용 안내 홈</a>
    <h1 className="mt-6 font-serif text-3xl">포항 장례 비용 비교</h1>
    <p className="mt-4">아래 금액은 후불제 상조 서비스의 기본 가격 예시입니다. 총예산을 잡을 때는 장례식장 시설료와 음식값, 화장료 또는 장지 비용을 더하세요.</p>
    <a className="mt-4 block underline" href="#facility-cost">포항의료원 빈소·안치실 사용료 계산하기</a>
    <GuideCall />
    <section className="my-7 divide-y divide-slate-200 border border-slate-200 bg-white px-5">
      {plans.map((plan,i)=><article className="py-5" key={plan.name}>
        <h2 className="flex flex-wrap justify-between gap-2 font-semibold">{plan.name}
          <span className="text-xl text-[#805b20]">{plan.price}만 원</span></h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{plan.staff} · {plan.vehicle}</p>
        {i<2 && <a className="mt-2 inline-block text-sm underline" href={i ? "/cost/family/" : "/cost/no-room/"}>{plan.name} 포함 내역 보기</a>}
      </article>)}
    </section>
    <FacilityCost />
    <h2 className="font-serif text-xl">포항 3일장 비용은 어떻게 계산하나요?</h2>
    <p className="my-3">실속 가족장에 조문객 50명 이하, 포항의료원 일반실과 안치실을 각각 40시간 쓰는 예시라면 상조 {plans[1].price}만 원과 시설 두 항목 72만 원을 더해 {plans[1].price+72}만 원입니다. 3일장이라도 실제 이용 시간에 따라 금액이 달라집니다.</p>
    <p className="mb-7">식대와 입관실, 장지 등은 별도입니다. 화장을 계획한다면 <a className="underline" href="/crematoria/">우현·구룡포 화장료</a>도 확인하세요.</p>
    <h2 className="font-serif text-xl">조문객 100명이면 얼마가 더 들까요?</h2>
    <p className="my-3">실속 가족장 {plans[1].price}만 원에 도우미 2명을 추가하면 상조 비용은 {plans[1].price+30}만 원입니다. 식대는 장례식장에 최소 주문 수량과 추가 주문 단위를 물어보고 실제 식사 인원으로 계산하세요.</p>
    <a className="action" href="/?plan=family#estimate">조문객 수에 맞춰 견적 계산하기</a>
    <h2 className="mt-8 font-serif text-xl">장례식장에 따로 물어볼 비용</h2>
    <ul className="my-4 list-disc space-y-2 pl-5">
      <li>빈소와 안치실은 각각 몇 시간 기준으로 계산하나요?</li>
      <li>무빈소로 진행할 때 안치료와 입관실 사용료는 얼마인가요?</li>
      <li>음식값에 음료, 일회용품, 접객 인력 비용도 들어가나요?</li>
    </ul>
    <nav className="grid gap-3 border-t pt-5 underline">
      <a href="/funeral-homes/">포항 북구·남구 장례식장 전화번호 찾기</a>
      <a href="/funeral-guide/">임종 전 준비사항과 장례 절차 확인하기</a>
    </nav>
  </main>;
}
