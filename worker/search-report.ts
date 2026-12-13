import type { Env } from "./api";

type Row = { query: string; clicks: number; impressions: number };

async function googleReport(env: Env, days: number) {
  const rows: Row[] = [];
  if (!env.GSC_SITE || !env.GSC_REFRESH_TOKEN || !env.GSC_CLIENT_ID || !env.GSC_CLIENT_SECRET)
    return { rows, period: "", message: "Google Search Console 계정 연결이 필요합니다." };
  // Google reports calendar days in Pacific time. Allow three days for finalized data.
  const date = (ago: number) => new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(new Date(Date.now() - ago * 86400000));
  const startDate = date(days + 2), endDate = date(3);
  try {
    const auth = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({ grant_type: "refresh_token", client_id: env.GSC_CLIENT_ID,
        client_secret: env.GSC_CLIENT_SECRET, refresh_token: env.GSC_REFRESH_TOKEN })
    });
    if (!auth.ok) throw new Error();
    const { access_token } = await auth.json() as {access_token:string};
    const response = await fetch("https://www.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(env.GSC_SITE) + "/searchAnalytics/query", {
      method: "POST", signal: AbortSignal.timeout(15000),
      headers: { Authorization: "Bearer " + access_token, "Content-Type":"application/json" },
      body: JSON.stringify({startDate,endDate,dimensions:["query"],rowLimit:25000,type:"web"})
    });
    if (!response.ok) throw new Error();
    const result = await response.json() as {rows?:{keys:string[]; clicks:number; impressions:number}[]};
    for (const item of result.rows ?? []) rows.push({query:item.keys[0],clicks:item.clicks,impressions:item.impressions});
    return { rows, period: startDate + " ~ " + endDate + " (태평양 시간, 최대 25,000개 검색어)", message:"" };
  } catch {
    return { rows:[], period:"", message:"Google 조회 실패. 속성 주소, 읽기 권한과 OAuth 인증 설정을 확인해 주세요." };
  }
}

export async function searchReport(env:Env, days:number) {
  const [google, naver, paths] = await Promise.all([googleReport(env,days), env.DB.prepare(`
    SELECT COALESCE(NULLIF(utm_term,''),'검색어 미제공') AS term,
      SUM(event_type IN ('phone_click','consult_request')) AS calls,
      SUM(event_type = 'estimate_complete') AS estimates
    FROM conversions WHERE created_at BETWEEN datetime('now','+9 hours',?) AND datetime('now','+9 hours')
      AND (lower(utm_source)='naver' OR lower(utm_source) GLOB 'naver_*')
    GROUP BY 1 ORDER BY calls DESC, estimates DESC, term`).bind("-"+days+" days").all(),
    env.DB.prepare(`
      SELECT CASE WHEN json_valid(meta_json) THEN
        COALESCE(CAST(json_extract(meta_json, '$.landing') AS TEXT), '미기록') ELSE '미기록' END AS landing,
        COALESCE(page_path, '미기록') AS destination,
        SUM(event_type IN ('phone_click','consult_request')) AS calls,
        SUM(event_type='estimate_complete') AS estimates
      FROM conversions
      WHERE created_at BETWEEN datetime('now','+9 hours',?) AND datetime('now','+9 hours')
        AND (lower(utm_source)='naver' OR lower(utm_source) GLOB 'naver_*')
      GROUP BY 1, 2 ORDER BY calls DESC, estimates DESC`)
      .bind("-"+days+" days").all()
  ]);
  return {google,naver:naver.results, paths:paths.results};
}
