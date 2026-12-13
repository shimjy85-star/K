import {test} from "node:test";
import assert from "node:assert/strict";
import {halls} from "../lib/halls";
import {crematoria} from "../lib/crematoria";
import {directions} from "../lib/directions";

test("장례식장과 화장장의 지도 앱 목적지와 QR 경로가 일치한다",()=>{
  const points=new Set<string>();
  for(const hall of [...halls,...crematoria]){
    const base=halls.some(h=>h.slug===hall.slug)?"funeral-homes":"crematoria";
    assert(directions(hall)[1].web.endsWith("/"+base+"/"+hall.slug+"/#directions"));
    const [k,t,n]=directions(hall).map(m=>new URL(m.app));
    assert.deepEqual([k.protocol,t.protocol,n.protocol],["kakaomap:","tmap:","nmap:"]);
    const point=k.searchParams.get("ep")!;
    const [lat,lng]=point.split(",");
    assert(+lat>35.9&&+lat<36.2&&+lng>129.3&&+lng<129.6);
    assert.equal(t.searchParams.get("goalx"),lng);
    assert.equal(t.searchParams.get("goaly"),lat);
    assert.equal(t.searchParams.get("goalname"),hall.name);
    assert.equal(n.searchParams.get("dlat"),lat);
    assert.equal(n.searchParams.get("dlng"),lng);
    assert.equal(n.searchParams.get("dname"),hall.name);
    points.add(point);
  }
  assert.equal(points.size,halls.length+crematoria.length);
});
