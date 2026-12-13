import type { Metadata } from "next";
import { GuideCall } from "./phone";
import { Checklist } from "./checklist";

const title="포항 장례 절차 | 부모님 임종 전 준비와 상을 당했을 때";
const description="요양병원에서 임종을 앞둔 가족을 위한 준비 목록과 상조 미가입 시 빈소·운구·입관 비용을 문의하는 방법을 안내합니다.";
export const metadata = {
  title:{absolute:title}, description, openGraph:{title,description,locale:"ko_KR"},
  ...(process.env.SITE_URL && { alternates: { canonical: new URL("/funeral-guide/", process.env.SITE_URL).href } }),
};

const questions = [
  ["상조에 가입하지 않았는데 장례를 어떻게 준비하나요?", "희망 장례식장에 먼저 안치와 빈소 이용 가능 여부를 물어보세요. 장례식장에 직접 의뢰할 수 있는 항목과 후불제 상조가 제공하는 인력·차량·장례용품을 나눠 적어 보세요. 같은 항목에 두 번 비용을 내지 않도록 계약 전에 포함 내역을 확인하세요."],
  ["요양병원에서 임종을 앞두고 있다면 무엇을 물어볼까요?", "병동에 야간 연락을 받을 가족의 번호와 예비 연락처를 남기세요. 임종 후에는 어느 창구에서 서류를 받고, 다른 장례식장으로 옮길 때 병원과 이송 담당자가 어디에서 만나는지 확인하세요. 가족이 멀리 있다면 현장에 먼저 도착할 사람을 정해 두세요."],
  ["포항에서 가족끼리 작게 장례를 준비하려면요?", "조문을 받는 시간을 짧게 정할지, 빈소 없이 가족만 모일지 먼저 상의하세요. 흥해나 오천 등 가족이 출발하는 곳을 기준으로 안치 시설까지의 이동과 발인 당일 모일 장소를 함께 정하면 좋습니다."],
  ["부모님 임종을 앞두고 무엇을 준비할까요?", "가족 중 병원·장례식장과 연락할 한 사람을 먼저 정하세요. 고인이 원하신 종교 예식이나 장지가 있는지, 조문을 받을지 가족끼리 이야기해 두면 빈소를 알아볼 때 도움이 됩니다. 영정에 쓸 사진은 가족이 가지고 있는 사진 중에서 골라두셔도 됩니다."],
  ["병원에서 상을 당하면 어디에 먼저 연락하나요?", "담당 의료진에게 사망 확인과 서류 발급 창구를 안내받으세요. 이용하려는 장례식장에는 고인이 계신 병원과 희망 장례 형태를 알려주고, 안치 가능 여부와 이송 시간·비용을 확인하세요. 빈소와 발인 일정이 정해진 뒤 부고를 전하면 장소나 시간을 다시 알리는 일을 줄일 수 있습니다."],
  ["포항 장례식장에 빈소를 문의할 때 무엇을 물어볼까요?", "가족장이라면 예상 조문객 수부터 알려주세요. 빈소 사용료와 안치료의 계산 단위, 접객 음식 주문 기준, 입관실 사용료를 각각 물어보세요. 야간에는 이송 접수 장소와 가족이 들어갈 출입구도 확인해 두세요."],
  ["빈소 없이 장례를 치르면 어떤 비용이 드나요?", "무빈소 장례는 조문객을 맞는 빈소를 마련하지 않는 방식입니다. 안치·입관·운구와 화장 또는 장지에 드는 비용은 따로 확인해야 합니다. 상조 견적에 포함된 차량 종류와 거리, 별도로 결제할 시설 비용을 서면으로 받아 비교해 보세요."],
];

export default function Guide() {
  return <main className="mx-auto max-w-3xl px-6 py-10">
    <a href="/" className="text-sm underline">포항 장례 비용 안내 홈</a>
    <h1 className="font-serif mt-8 text-3xl leading-relaxed">포항 장례 절차와 부모님 임종 전 준비사항</h1>
    <p className="mt-4 leading-7">임종 전 준비부터 빈소 문의까지, 지금 필요한 순서부터 확인하세요.</p>
    <GuideCall />
    <nav aria-label="상황별 장례 안내" className="mt-5 grid gap-3 text-sm underline underline-offset-4 sm:grid-cols-2">
      <a href="#no-plan">상조 미가입 시 장례 준비</a>
      <a href="#before">임종 전 가족이 준비할 것</a>
      <a href="#hospital">병원에서 상을 당했을 때</a>
      <a href="#checklist">장례 준비 목록 체크하기</a>
      <a href="#call">장례식장 전화 문의 예시</a>
    </nav>
    {questions.map(([title, body],i) => <section id={["no-plan","nursing","small","before","hospital","room","without-room"][i]} key={title} className="mt-8 scroll-mt-5 border-t border-slate-300 pt-6">
      <h2 className="font-serif text-xl leading-relaxed">{title}</h2><p className="mt-3 leading-8">{body}</p>
    </section>)}
    <section id="call" className="mt-8 scroll-mt-5 bg-[#0F172A] p-6 text-white">
      <h2 className="font-serif text-xl">포항 장례식장에 전화할 때 이렇게 물어보세요</h2>
      <p className="my-4 leading-7">“지금 포항 ○○병원에 있습니다. 오늘 안치가 가능한가요? 병원에서 오는 차량 비용과 안치료를 각각 알려주세요.”</p>
      <p className="mb-4 leading-7">“가까운 가족 20명 정도 모일 예정입니다. 작은 빈소를 쓰는 경우와 빈소 없이 입관만 하는 경우에 시설비가 얼마나 다른가요?”</p>
      <a className="text-[#e4c68c] underline" href="/funeral-homes/">북구·남구 장례식장 11곳 전화번호 찾기</a>
    </section>
    <Checklist />
    <nav className="my-8 grid gap-4 underline">
      <a href="/cost/family/">조문을 받는 가족장 비용과 인력 구성</a>
      <a href="/cost/no-room/">무빈소 장례 비용과 입관 절차</a>
      <a href="/cost/">상조 상품 4종 가격 비교</a>
    </nav>
    <p className="text-sm text-slate-600">지역 시설 이용 절차 참고 · <a className="underline" href="https://web9.pmc.or.kr/front/funeral/guide.do">포항의료원 장례식장 이용 안내</a></p>
  </main>;
}
