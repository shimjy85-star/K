import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { handleApi, type Env } from "../worker/api";
import worker from "../worker/index";

// SQL은 실제 SQLite에서 실행합니다. Cloudflare D1 결과 봉투만 어댑트합니다.
function fixture() {
  const sqlite = new DatabaseSync(":memory:");
  const migration = readFileSync("migrations/0001_initial.sql", "utf8");
  sqlite.exec(migration); sqlite.exec(migration);
  sqlite.exec(readFileSync("migrations/0002_blog.sql", "utf8"));
  function prepare(sql: string, values: SQLInputValue[] = []) {
    const all = async () => ({ success: true, results: sqlite.prepare(sql).all(...values), meta: {} });
    return {
      bind: (...bound: SQLInputValue[]) => prepare(sql, bound),
      run: async () => { const info = sqlite.prepare(sql).run(...values); return { success: true, results: [], meta: { last_row_id: Number(info.lastInsertRowid), changes: info.changes } }; },
      all,
      first: async () => sqlite.prepare(sql).get(...values) ?? null,
    };
  }
  const env = {
    DB: { prepare, batch: (statements: { all: () => Promise<unknown> }[]) => Promise.all(statements.map(statement => statement.all())) },
    ADMIN_TOKEN: "test-only-admin-secret-32-characters-minimum",
    ASSETS: { fetch: async (request: Request) => new Response(new URL(request.url).pathname, { headers: { "Content-Type": "text/html" } }) },
  } as unknown as Env;
  function request(path: string, method = "GET", data?: unknown, admin = false, headers: Record<string, string> = {}) {
    return handleApi(new Request(`https://example.test${path}`, { method, headers: { ...(data !== undefined ? { "Content-Type": "application/json" } : {}), ...(admin ? { Authorization: `Bearer ${env.ADMIN_TOKEN}` } : {}), ...headers }, ...(data !== undefined ? { body: JSON.stringify(data) } : {}) }), env);
  }
  return { sqlite, env, request };
}
const parse = async (response: Response) => await response.json() as Record<string, any>;

test("blog: 인증, 초안 저장, 중복 및 동시 편집 보호", async ()=>{
  const {request}=fixture();
  const path="/api/blog";
  const post={title:"가격 비교",keyword:"가족장",planned:"2026-12-15",destination:"/cost/",draft:"초안",published_url:""};
  assert.equal((await request(path)).status,401);
  assert.equal((await request(path,"POST",post)).status,401);
  const save=(data:unknown)=>request(path,"POST",data,true);
  assert.equal((await save({...post,published_url:"https://example.org/"})).status,400);
  assert.equal((await save({...post,destination:"//example.org/"})).status,400);
  assert.equal((await save({...post,title:"시설료 안내",destination:"/cost/?utm_source=naver_blog&utm_medium=referral&utm_campaign=post_1#facility-cost"})).status,200);
  const saved=(await parse(await save(post))).post;
  assert.equal(saved.revision,1);
  assert.equal((await save(post)).status,409);
  assert.equal((await save({...saved,draft:"수정"})).status,200);
  assert.equal((await save(saved)).status,409);
  assert.equal((await parse(await request(path,"GET",undefined,true))).posts.find((p:{id:number})=>p.id===saved.id).draft,"수정");
});

test("conversions: 파라미터 바인딩, 기본값, KST, 빈 집계 및 기간 필터", async () => {
  const f = fixture();
  try {
    const empty = await parse(await f.request("/api/conversions/summary", "GET", undefined, true));
    assert.deepEqual(empty.totals, { total_events: 0, phone_clicks: 0, estimate_completes: 0, consult_requests: 0 });
    const term = "포항'); DROP TABLE conversions; --";
    const response = await f.request("/api/conversions", "POST", { event_type: "phone_click", utm_term: term, meta: { source: "test" } });
    assert.equal(response.status, 201);
    assert.equal((await parse(response)).id, 1);
    await f.request("/api/conversions", "POST", { event_type: "estimate_complete", utm_term: term });
    await f.request("/api/conversions", "POST", { event_type: "consult_request" });
    f.sqlite.prepare("INSERT INTO conversions(event_type, created_at) VALUES (?, ?)").run("phone_click", "2000-01-01 00:00:00");
    const result = await parse(await f.request("/api/conversions/summary?days=7", "GET", undefined, true));
    assert.equal(result.totals.total_events, 3);
    assert.equal(result.totals.phone_clicks, 1); assert.equal(result.totals.estimate_completes, 1); assert.equal(result.totals.consult_requests, 1);
    assert.equal(result.terms.find((row: any) => row.utm_term === term).total_events, 2);
    assert.equal(result.recent[0].id, 3);
    assert.deepEqual(result.recent.find((row: any) => row.id === 1).meta, { source: "test" });
    assert.equal(result.recent[0].stay_seconds, 0);
    assert.equal(result.period.timezone, "Asia/Seoul");
    const time = Date.parse(result.recent[0].created_at.replace(" ", "T") + "+09:00");
    assert.ok(Math.abs(Date.now() - time) < 5000);
  } finally { f.sqlite.close(); }
});

test("summary: 최근 30건 제한, 기간·인증 검증", async () => {
  const f = fixture();
  try {
    for (let i = 0; i < 35; i++) await f.request("/api/conversions", "POST", { event_type: "phone_click" });
    const result = await parse(await f.request("/api/conversions/summary?days=1", "GET", undefined, true));
    assert.equal(result.recent.length, 30); assert.equal(result.recent[0].id, 35); assert.equal(result.recent[29].id, 6);
    assert.equal((await f.request("/api/conversions/summary")).status, 401);
    assert.equal((await f.request("/api/conversions/summary", "GET", undefined, false, { Authorization: "Bearer wrong" })).status, 401);
    for (const days of ["0", "366", "-1", "1.5", "abc", ""]) assert.equal((await f.request(`/api/conversions/summary?days=${days}`, "GET", undefined, true)).status, 400);
    delete f.env.ADMIN_TOKEN;
    assert.equal((await f.request("/api/conversions/summary")).status, 503);
  } finally { f.sqlite.close(); }
});

test("입력 오류·교차 출처·메서드·알 수 없는 API 처리", async () => {
  const f = fixture();
  try {
    for (const data of [{ event_type: "invalid" }, { event_type: "phone_click", stay_seconds: -1 }, { event_type: "phone_click", device_type: "bad" }, { event_type: "phone_click", utm_term: "x".repeat(301) }]) assert.equal((await f.request("/api/conversions", "POST", data)).status, 400);
    assert.equal((await f.request("/api/conversions", "POST", { event_type: "phone_click", meta: { payload: "x".repeat(17000) } })).status, 413);
    assert.equal((await f.request("/api/conversions", "POST", { event_type: "phone_click" }, false, { Origin: "https://other.test" })).status, 403);
    assert.equal((await f.request("/api/conversions")).status, 405);
    assert.equal((await f.request("/api/no-such-route")).status, 404);
    assert.equal((await handleApi(new Request("https://example.test/api/conversions", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" }), f.env)).status, 400);
    assert.equal((await handleApi(new Request("https://example.test/api/conversions", { method: "POST", body: "{}" }), f.env)).status, 415);
  } finally { f.sqlite.close(); }
});

test("부고 생성·JSON 왕복·고유 ID·404·개인정보 캐시 차단", async () => {
  const f = fixture();
  try {
    const input = { deceased_name: "故 테스트 님", funeral_home: "테스트 장례식장", age: 80, chief_mourners: [{ relation: "자녀", name: "테스트" }], accounts_json: [{ bank: "테스트 은행", holder: "테스트", account: "000-000" }], passed_at: "2026-12-10T12:00:00+09:00", funeral_at: "2026-12-12T08:00:00+09:00" };
    assert.equal((await f.request("/api/obituaries", "POST", input)).status, 401);
    const createdResponse = await f.request("/api/obituaries", "POST", input, true);
    assert.equal(createdResponse.status, 201);
    const created = await parse(createdResponse);
    assert.match(created.id, /^pohang-\d{8}-[a-f0-9]{24}$/);
    assert.equal(created.shareUrl, `https://example.test/obituary/${created.id}`);
    const response = await f.request(`/api/obituaries/${created.id}`);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    const result = await parse(response);
    assert.deepEqual(result.obituary.accounts_json, input.accounts_json);
    assert.deepEqual(result.obituary.chief_mourners, input.chief_mourners);
    assert.equal(result.obituary.deceased_name, input.deceased_name);
    assert.notEqual((await parse(await f.request("/api/obituaries", "POST", input, true))).id, created.id);
    assert.equal((await f.request("/api/obituaries/missing")).status, 404);
    assert.equal((await f.request("/api/obituaries", "POST", { ...input, age: 200 }, true)).status, 400);
    assert.equal((await f.request("/api/obituaries", "POST", { ...input, funeral_at: "2020-01-01T00:00:00+09:00" }, true)).status, 400);
    assert.equal((await f.request("/api/obituaries", "POST", { ...input, passed_at: "2026-12-10T12:00" }, true)).status, 400);
  } finally { f.sqlite.close(); }
});

test("공유 URL 내부 재작성과 정적 관리 페이지 라우팅", async () => {
  const f = fixture();
  try {
    const result = await worker.fetch(new Request("https://example.test/obituary/pohang-test"), f.env);
    assert.equal(await result.text(), "/obituary/view/");
    assert.equal(result.headers.get("X-Robots-Tag"), "noindex, nofollow, noarchive");
    assert.equal(await (await worker.fetch(new Request("https://example.test/obituary/create/"), f.env)).text(), "/obituary/create/");
    assert.equal(await (await worker.fetch(new Request("https://example.test/admin/dashboard/"), f.env)).text(), "/admin/dashboard/");
  } finally { f.sqlite.close(); }
});

test("D1 장애는 내부 SQL·개인정보를 응답에 노출하지 않음", async () => {
  const f = fixture();
  try {
    f.env.DB = { prepare: () => { throw new Error("private database failure"); } } as unknown as D1Database;
    const response = await f.request("/api/conversions", "POST", { event_type: "phone_click" });
    assert.equal(response.status, 500);
    assert.ok(!(await response.text()).includes("private database failure"));
  } finally { f.sqlite.close(); }
});
test("네이버 유입 페이지와 실제 클릭 페이지를 분리하고 타 채널을 제외함", async () => {
  const f = fixture();
  try {
    for (const utm_source of ["naver", "google"]) {
      await f.request("/api/conversions", "POST", {
        event_type: "consult_request", utm_source,
        page_path: "/", meta: { landing: "/cost/family/" },
      });
    }
    const report = await parse(await f.request("/api/search-report?days=7", "GET", undefined, true));
    assert.deepEqual(report.paths, [{landing:"/cost/family/", destination:"/", calls:1, estimates:0}]);
  } finally { f.sqlite.close(); }
});
