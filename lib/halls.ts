export function venueMap(h:{slug:string;address:string}){
  return h.slug==="city" ? "https://map.naver.com/p/search/"+encodeURIComponent("포항시티병원장례식장")+"/place/35470655?entry=pll"
    : "https://map.naver.com/p/search/"+encodeURIComponent(h.address);
}

// 경상북도 장례식장 현황 2025-01-01 기준
export const halls = [
  ["semyung", "포항세명기독병원장례식장", "남구", "상공로 120", "289-1919"],
  ["stmary", "포항성모병원장례식장", "남구", "대잠동길 17", "260-8048"],
  ["gukhwawon", "교원예움 포항국화원장례식장", "남구", "희망대로 644", "272-4444"],
  ["medical-center", "경상북도포항의료원 장례식장", "북구", "용흥로 36", "245-0444"],
  ["citizen", "포항시민전문장례식장", "북구", "새천년대로 1191", "253-4444"],
  ["heunghae", "흥해경희요양병원장례식장", "북구", "흥해읍 동해대로 1515 지하 1층", "262-4411"],
  ["city", "시티병원장례식장", "북구", "장량로31번길 56", "231-4444"],
  ["e-hospital", "포항e병원장례식장", "북구", "중흥로 227", "272-4414"],
  ["jeil", "쉴낙원 포항제일장례식장", "남구", "해병로 63", "293-4004"],
  ["ocheon-samsung", "오천삼성병원장례식장", "남구", "오천읍 충무로 10", "292-6789"],
  ["cheonsang", "천상포항장례식장", "남구", "오천읍 송덕로 324", "291-9000"],
].map(([slug, name, area, street, phone]) => ({
  slug, name, area, address: "포항시 " + area + " " + street, phone: "054-" + phone,
}));
