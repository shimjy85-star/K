import { halls } from "./halls";

const sources = [
  ["semyung","세명기독병원","부고 안내","https://www.phgidok.com/main/funeral_intro/funeral_notice/"],
  ["stmary","성모병원","부고 안내","https://www.pohangsmh.co.kr/content/02guide/04_02.php"],
  ["jeil","쉴낙원","상주 검색","https://www.shillakwon.com/bbs/board.php?bo_table=find_user&sca=&sop=and&jijum=278"],
  ["gukhwawon","국화원","빈소 현황","https://e-iris.co.kr/display/parlor/autoMatic/307/60"],
  ["medical-center","의료원","빈소 이용 현황","https://pmc.or.kr/front/funeral/funeralHome.do"],
  ["citizen","시민","빈소 현황","https://www.funein.com/pohangcitizen/manage/viewer/"],
  ["cheonsang","천상","장례식장 안내","https://www.054-291-9000.co.kr/"],
] as const;

export const notices = sources.map(([slug,label,kind,url])=>{
  const hall=halls.find(h=>h.slug===slug);
  if(!hall) throw new Error(slug);
  return {...hall,label,kind,url,embed:slug!=="medical-center"};
});
