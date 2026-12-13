const staff = "장례지도사 1명(3일) · 입관지도사 1명";
const common = ["종교별 장례 의전", "화장용 오동나무관", "입관용품"];
const vehicle = "관내 무료 운구 · 리무진 또는 영구버스 중 1대 선택";
const clothing = "남녀 상복 각 3벌";

export const plans = [
  { name: "일반형", price: 280, caption: "조문객 접객 인력 포함", staff: staff + " · 장례관리사 3명(각 10시간)", vehicle, items: [...common, "고급 저마 수의", clothing, "생화 꽃관 장식"] },
  { name: "절약형", price: 180, caption: "가까운 분들과 소규모 조문", staff, vehicle, items: [...common, "화장용 수의", clothing] },
  { name: "가족형(무빈소)", price: 120, caption: "빈소 없이 가족끼리", staff, vehicle: "관내 무료 운구 · 고인 전용 운구차량", items: [...common, "화장용 수의"] },
];
