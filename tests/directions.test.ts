import {test} from "node:test";
import assert from "node:assert/strict";
import {halls} from "../lib/halls";
import {directions} from "../lib/directions";

test("11개 시설의 지도 앱 목적지가 같은 좌표를 사용한다",()=>{
  const points=new Set<string>();
  for(const hall of halls){
    const [k,t,n]=directions(hall).map(m=>new URL(m.app));
    assert.deepEqual([k.protocol,t.protocol,n.protocol],["kakaomap:","tmap:","nmap:"]);
    const point=k.searchParams.get("ep")!;
    const [lat,lng]=point.split(",");
    assert(+lat>35.9&&+lat<36.2&&+lng>129.3&&+lng<129.5);
    assert.equal(t.searchParams.get("goalx"),lng);
    assert.equal(t.searchParams.get("goaly"),lat);
    assert.equal(t.searchParams.get("goalname"),hall.name);
    assert.equal(n.searchParams.get("dlat"),lat);
    assert.equal(n.searchParams.get("dlng"),lng);
    assert.equal(n.searchParams.get("dname"),hall.name);
    points.add(point);
  }
  assert.equal(points.size,11);
});
