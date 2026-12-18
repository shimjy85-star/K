import { conversionSchema, obituarySchema, type ObituaryInput, type ConversionSummary, type ConversionRow } from "../lib/contracts";
import { z } from "zod";

import { searchReport } from "./search-report";
export interface Env {
  GSC_SITE?: string; GSC_CLIENT_ID?: string; GSC_CLIENT_SECRET?: string; GSC_REFRESH_TOKEN?: string;
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_TOKEN?: string;
  DISABLE_TRACKING?: string;
}
class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
const LIMIT = 16_384;
export function json(value: unknown, status = 200, headers: HeadersInit = {}) {
  return Response.json(value, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers } });
}
function methodNotAllowed(allow: string) {
  return json({ ok: false, error: { code: "METHOD_NOT_ALLOWED", message: "허용되지 않은 요청 방식입니다." } }, 405, { Allow: allow });
}
async function body(request: Request): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new HttpError(415, "CONTENT_TYPE", "application/json 형식으로 요청해 주세요.");
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, "EMPTY_BODY", "요청 내용을 입력해 주세요.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > LIMIT) { await reader.cancel(); throw new HttpError(413, "BODY_TOO_LARGE", "요청 내용은 16KB 이하여야 합니다."); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try { return JSON.parse(new TextDecoder().decode(bytes)); }
  catch { throw new HttpError(400, "INVALID_JSON", "JSON 형식이 올바르지 않습니다."); }
}
async function requireAdmin(request: Request, env: Env) {
  if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 32) throw new HttpError(503, "ADMIN_NOT_CONFIGURED", "관리자 인증이 설정되지 않았습니다.");
  const supplied = request.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1] ?? "";
  if (!supplied || supplied.length > 512) throw new HttpError(401, "UNAUTHORIZED", "관리자 인증이 필요합니다.");
  const encoder = new TextEncoder();
  const [expected, actual] = await Promise.all([env.ADMIN_TOKEN, supplied].map(secret => crypto.subtle.digest("SHA-256", encoder.encode(secret))));
  const a = new Uint8Array(expected), b = new Uint8Array(actual);
  let different = 0;
  for (let i = 0; i < a.length; i++) different |= a[i] ^ b[i];
  if (different) throw new HttpError(401, "UNAUTHORIZED", "관리자 인증 정보가 올바르지 않습니다.");
}
function parseStored(value: string | null): unknown {
  if (!value) return null;
  try { return JSON.parse(value); } catch { return null; }
}
type StoredConversion = Omit<ConversionRow, "meta"> & { meta_json: string | null };
type StoredObituary = Omit<ObituaryInput, "chief_mourners" | "accounts_json"> & { id: string; created_at: string; chief_mourners: string | null; accounts_json: string | null };
const kst = (date: Date) => new Date(date.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 19).replace("T", " ");

export async function handleApi(request: Request, env: Env): Promise<Response> {
  try {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "");
    // 브라우저의 교차 출처 기록 및 관리자 쓰기를 거부합니다.
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) throw new HttpError(403, "ORIGIN_NOT_ALLOWED", "동일한 사이트에서 요청해 주세요.");
    if (path === "/api/blog") {
      await requireAdmin(request, env);
      if (request.method === "GET") {
        const rows = await env.DB.prepare("SELECT * FROM blog_posts ORDER BY planned, id").all();
        return json({posts:rows.results});
      }
      if (request.method !== "POST") return methodNotAllowed("GET, POST");
      const post = z.object({
        id:z.number().int().positive().optional(), revision:z.number().int().positive().optional(),
        title:z.string().trim().min(2).max(100), keyword:z.string().trim().min(2).max(60),
        planned:z.string().date(),
        destination:z.string().max(165).regex(/^\/(?:cost\/(?:family\/|no-room\/)?|funeral-guide\/|crematoria\/|funeral-homes\/(?:(?:stmary|semyung|board)\/)?)?(?:\?utm_source=naver_blog&utm_medium=referral&utm_campaign=[a-z0-9_-]{1,50})?(?:#facility-cost)?$/),
        draft:z.string().max(4500),
        published_url:z.string().trim().regex(/^(?:https:\/\/(?:m\.)?blog\.naver\.com\/[\w.-]+\/\d+\/?)?$/,"네이버 블로그의 글 주소를 입력하세요.")
      }).parse(await body(request));
      const values = [post.title,post.keyword,post.planned,post.destination,post.draft,post.published_url];
      const row = post.id
        ? await env.DB.prepare("UPDATE OR IGNORE blog_posts SET title=?,keyword=?,planned=?,destination=?,draft=?,published_url=?,revision=revision+1 WHERE id=? AND revision=? RETURNING *").bind(...values,post.id,post.revision??0).first()
        : await env.DB.prepare("INSERT OR IGNORE INTO blog_posts(title,keyword,planned,destination,draft,published_url) VALUES(?,?,?,?,?,?) RETURNING *").bind(...values).first();
      if (!row) throw new HttpError(409,"CONFLICT","같은 제목이 있거나 다른 기기에서 수정했습니다. 원고를 복사한 뒤 새로고침하세요.");
      return json({post:row});
    }
    if (path === "/api/search-report") {
      if (request.method !== "GET") return methodNotAllowed("GET");
      await requireAdmin(request, env);
      const days = Number(url.searchParams.get("days") ?? 7);
      if (![1,7,30,90].includes(days)) throw new HttpError(400,"INVALID_DAYS","지원하지 않는 기간입니다.");
      return json(await searchReport(env, days));
    }
    if (path === "/api/conversions") {
      if (env.DISABLE_TRACKING === "1") throw new HttpError(503, "TRACKING_DISABLED", "전환 기록을 사용하지 않습니다.");
      if (request.method !== "POST") return methodNotAllowed("POST");
      const input = conversionSchema.parse(await body(request));
      const result = await env.DB.prepare(`INSERT INTO conversions
        (event_type, utm_source, utm_medium, utm_term, device_type, page_path, stay_seconds, meta_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(input.event_type, input.utm_source ?? null, input.utm_medium ?? null, input.utm_term ?? null, input.device_type ?? null, input.page_path ?? null, input.stay_seconds, input.meta ? JSON.stringify(input.meta) : null).run();
      return json({ ok: true, id: result.meta.last_row_id }, 201);
    }
    if (path === "/api/conversions/summary") {
      if (request.method !== "GET") return methodNotAllowed("GET");
      await requireAdmin(request, env);
      const rawDays = url.searchParams.get("days") ?? "7";
      if (!/^\d{1,3}$/.test(rawDays) || Number(rawDays) < 1 || Number(rawDays) > 365) throw new HttpError(400, "INVALID_DAYS", "days는 1~365 사이의 정수여야 합니다.");
      const days = Number(rawDays);
      const now = new Date();
      const to = kst(now), from = kst(new Date(now.getTime() - days * 86_400_000));
      const counts = `COUNT(*) AS total_events,
        COALESCE(SUM(CASE WHEN event_type = 'phone_click' THEN 1 ELSE 0 END), 0) AS phone_clicks,
        COALESCE(SUM(CASE WHEN event_type = 'estimate_complete' THEN 1 ELSE 0 END), 0) AS estimate_completes,
        COALESCE(SUM(CASE WHEN event_type = 'consult_request' THEN 1 ELSE 0 END), 0) AS consult_requests`;
      const where = "created_at >= ? AND created_at <= ?";
      // batch는 동일 시점의 일관된 집계와 최근 로그를 반환합니다.
      const [totals, terms, recent] = await env.DB.batch([
        env.DB.prepare(`SELECT ${counts} FROM conversions WHERE ${where}`).bind(from, to),
        env.DB.prepare(`SELECT COALESCE(NULLIF(utm_term, ''), '(검색어 미제공)') AS utm_term, ${counts} FROM conversions WHERE ${where} GROUP BY COALESCE(NULLIF(utm_term, ''), '(검색어 미제공)') ORDER BY total_events DESC, utm_term ASC`).bind(from, to),
        env.DB.prepare(`SELECT * FROM conversions WHERE ${where} ORDER BY created_at DESC, id DESC LIMIT 30`).bind(from, to),
      ]);
      const logs = (recent.results as unknown as StoredConversion[]).map(({ meta_json, ...row }) => ({ ...row, meta: parseStored(meta_json) }));
      return json({ ok: true, days, period: { from, to, timezone: "Asia/Seoul" }, totals: totals.results[0], terms: terms.results, recent: logs } satisfies Omit<ConversionSummary, "totals" | "terms" | "recent"> & { totals: unknown; terms: unknown; recent: unknown });
    }
    if (path === "/api/obituaries") {
      if (request.method !== "POST") return methodNotAllowed("POST");
      await requireAdmin(request, env);
      const input = obituarySchema.parse(await body(request));
      const id = `pohang-${kst(new Date()).slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().replaceAll("-", "").slice(0, 24)}`;
      await env.DB.prepare(`INSERT INTO obituaries
        (id, deceased_name, age, funeral_home, room_no, address, burial_site, passed_at, funeral_at, chief_mourners, accounts_json, message)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(id, input.deceased_name, input.age ?? null, input.funeral_home, input.room_no ?? null, input.address ?? null, input.burial_site ?? null, input.passed_at ?? null, input.funeral_at ?? null, JSON.stringify(input.chief_mourners), JSON.stringify(input.accounts_json), input.message ?? null).run();
      return json({ ok: true, id, shareUrl: new URL(`/obituary/${id}`, url.origin).href }, 201);
    }
    const match = path.match(/^\/api\/obituaries\/([a-zA-Z0-9_-]{1,100})$/);
    if (match) {
      if (request.method !== "GET") return methodNotAllowed("GET");
      const row = await env.DB.prepare("SELECT * FROM obituaries WHERE id = ?").bind(match[1]).first<StoredObituary>();
      if (!row) throw new HttpError(404, "NOT_FOUND", "부고장을 찾을 수 없습니다.");
      return json({ ok: true, obituary: { ...row, chief_mourners: parseStored(row.chief_mourners) ?? [], accounts_json: parseStored(row.accounts_json) ?? [] } });
    }
    throw new HttpError(404, "NOT_FOUND", "요청하신 API를 찾을 수 없습니다.");
  } catch (error) {
    if (error instanceof z.ZodError) return json({ ok: false, error: { code: "VALIDATION_ERROR", message: error.issues[0]?.message ?? "입력값을 확인해 주세요.", fields: error.issues.map(issue => ({ path: issue.path.join("."), message: issue.message })) } }, 400);
    if (error instanceof HttpError) return json({ ok: false, error: { code: error.code, message: error.message } }, error.status);
    // 개인정보·계좌·인증 토큰이 로그에 남지 않도록 요청 본문과 DB 오류를 출력하지 않습니다.
    console.error("D1 API request failed");
    return json({ ok: false, error: { code: "INTERNAL_ERROR", message: "서버에서 요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요." } }, 500);
  }
}
