import { plans } from "../../../lib/plans";
import { GuideCall } from "../../funeral-guide/phone";

const guides = {
  family: {
    index: 1, title: "포항 가족장 비용과 조문객별 견적",
    intro: "빈소를 마련하고 가까운 친지와 조문객을 맞는 경우의 비용입니다.",
    question: "조문객이 100명 정도라면 얼마인가요?",
    answer: "실속 가족장에 도우미 2명을 추가하면 30만 원이 더해져 상조 비용은 290만 원입니다. 식대는 별도이므로 장례식장에 한 끼 단가와 최소 주문 수량을 확인하세요.",
    other: "/cost/no-room/", link: "빈소 없이 가족끼리 보내는 경우",
  },
  "no-room": {
    index: 0, title: "포항 무빈소 장례 비용과 진행 절차",
    intro: "조문객을 위한 빈소를 마련하지 않고 가족끼리 고인을 보내는 방식입니다.",
    question: "빈소를 쓰지 않으면 어디에서 작별하나요?",
    answer: "안치할 시설에 가족 면회와 입관 참관이 가능한지 먼저 문의하세요. 가족이 모일 장소와 시간을 정하고, 화장이나 매장 일정에 맞춰 발인 시각과 차량을 확인합니다. 빈소를 쓰지 않아도 안치실과 입관실 비용이 들 수 있습니다.",
    other: "/cost/family/", link: "빈소에서 조문을 받는 가족장 비용",
  },
};
type Props = {params: Promise<{type:keyof typeof guides}>};
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(guides).map(type => ({type}));
}
export async function generateMetadata({params}: Props) {
  const {type} = await params;
  const guide = guides[type];
  const title = type === "family" ? "포항 가족장 비용 | 50명·100명 견적 비교" : "포항 무빈소 장례 비용 | 안치·입관·발인 절차";
  const description = type === "family" ? "실속 가족장 상조 비용 예시로 50명 이하 260만 원, 100명 내외 290만 원을 비교하세요. 식대와 시설료 별도." : "포항 무빈소 가족장 상조 가격 예시 180만 원의 포함 품목과 별도 안치료·입관실 비용 확인 방법을 안내합니다.";
  return {
    title: {absolute:title}, description, openGraph: {title, description, locale:"ko_KR"},
    ...(process.env.SITE_URL && {alternates:{canonical:new URL("/cost/"+type+"/",process.env.SITE_URL).href}}),
  };
}
export default async function Cost({params}: Props) {
  const {type} = await params;
  const guide = guides[type];
  const plan = plans[guide.index];
  return <main className="mx-auto max-w-2xl px-5 py-8">
    <a className="text-sm underline" href="/">포항 장례 비용 안내 홈</a>
    <h1 className="font-serif my-5 text-3xl leading-snug">{guide.title}</h1>
    <p className="leading-7">{guide.intro}</p>
    <section className="my-6 bg-[#0F172A] p-6 text-white">
      <h2>{plan.name} · 상조 기본 가격 예시</h2>
      <p className="my-4 text-4xl text-[#dec28e]">{plan.price}만 원</p>
      <p className="text-sm leading-6">시설 사용료, 음식값, 화장료와 장지 비용은 별도입니다.</p>
      <GuideCall />
    </section>
    <a className="underline" href={"/?plan="+type+"#estimate"}>이 상품으로 예상 비용 계산하기</a>
    <h2 className="font-serif mb-3 mt-9 text-xl">기본 가격에 포함된 항목</h2>
    <p className="leading-8">{[plan.staff,plan.vehicle,...plan.items].join(" · ")}</p>
    {type === "family" && <section className="my-7 bg-white p-5">
      <h2 className="font-serif text-xl">조문객 수에 따른 상조 비용 예시</h2>
      {["50명 이하 · 기본 인력","100명 내외 · 도우미 2명 추가","200명 이상 · 도우미 4명 추가"].map((label,i)=>
        <p key={label} className="mt-3 flex flex-wrap justify-between gap-2 border-t pt-3 text-sm">{label}<strong>{plan.price+i*30}만 원</strong></p>)}
      <a className="mt-4 inline-block underline" href="/cost/#facility-cost">포항의료원 시설료 따로 계산하기</a>
    </section>}
    <h2 className="font-serif mb-3 mt-9 text-xl">{guide.question}</h2>
    <p className="leading-8">{guide.answer}</p>
    <nav className="mt-8 grid gap-4 border-t pt-6 underline">
      <a href="/cost/">포항 장례 비용 4가지 상품 비교</a>
      <a href={guide.other}>{guide.link}</a><a href="/funeral-homes/">장례식장에 시설 비용 문의하기</a>
      <a href="/funeral-guide/">임종 전 준비와 장례 절차</a>
    </nav>
  </main>;
}
