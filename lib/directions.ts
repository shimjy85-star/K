// WGS84 위도, 경도. 배웅 포항시 시설별 길찾기 좌표(2026-12-13 확인).
const locations: Record<string, [number, number]> = {
  // 화장시설 도로명주소 좌표 (FindBy 우현동, GPR 장의포털 구룡포리)
  uhyeon:[36.057204,129.3524004],
  guryongpo:[35.992699,129.546594],
  semyung:[36.0182334,129.3613143],
  stmary:[36.0156502,129.3399426],
  gukhwawon:[36.0107873,129.3436386],
  "medical-center":[36.0350718,129.3537829],
  citizen:[36.073235,129.3778609],
  heunghae:[36.1078773,129.3413034],
  city:[36.0876057,129.3852481],
  "e-hospital":[36.0239141,129.3583128],
  jeil:[35.9881826,129.4030569],
  "ocheon-samsung":[35.9759171,129.4106388],
  cheonsang:[35.9512564,129.402269],
};

export function directions(hall:{slug:string;name:string}) {
  const [lat,lng]=locations[hall.slug];
  const name=encodeURIComponent(hall.name);
  const origin="https://pohang-yewon.pohang-yewon.workers.dev";
  return [
    {id:"kakao",label:"카카오맵",app:`kakaomap://route?ep=${lat},${lng}&by=car`,
      web:`https://map.kakao.com/link/to/${name},${lat},${lng}`},
    {id:"tmap",label:"티맵",app:`tmap://route?goalx=${lng}&goaly=${lat}&goalname=${name}`,
      web:`${origin}/${["uhyeon","guryongpo"].includes(hall.slug)?"crematoria":"funeral-homes"}/${hall.slug}/#directions`},
    {id:"naver",label:"네이버지도",app:`nmap://route/car?dlat=${lat}&dlng=${lng}&dname=${name}&appname=${encodeURIComponent(origin)}`,
      web:`https://map.naver.com/p/directions/-/${lng},${lat},${name}/-/car`},
  ];
}
