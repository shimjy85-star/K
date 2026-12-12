import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) => text(max).nullish();
export const conversionSchema = z.object({
  event_type: z.enum(["phone_click", "estimate_complete", "consult_request"]),
  utm_source: optional(120),
  utm_medium: optional(120),
  utm_term: optional(300),
  device_type: z.enum(["mobile", "desktop", "tablet"]).nullish(),
  page_path: z.string().max(500).startsWith("/").nullish(),
  stay_seconds: z.number().int().min(0).max(604800).default(0),
  meta: z.record(z.string(), z.unknown()).nullish(),
});
export type ConversionInput = z.infer<typeof conversionSchema>;
export type EventType = ConversionInput["event_type"];
export const obituarySchema = z.object({
  deceased_name: text(80).min(1, "고인 성함을 입력해 주세요."),
  age: z.number().int().min(0).max(150).nullish(),
  funeral_home: text(150).min(1, "장례식장을 입력해 주세요."),
  room_no: optional(80),
  address: optional(300),
  burial_site: optional(200),
  // 입력 화면과 API 모두 시간대가 명시된 ISO 8601만 허용합니다.
  passed_at: z.iso.datetime({ offset: true }).nullish(),
  funeral_at: z.iso.datetime({ offset: true }).nullish(),
  chief_mourners: z.array(z.object({ relation: text(40), name: text(80).min(1) })).max(30).default([]),
  accounts_json: z.array(z.object({ bank: text(40).min(1), holder: text(80).min(1), account: text(80).min(1) })).max(10).default([]),
  message: optional(2000),
}).refine(value => !value.passed_at || !value.funeral_at || Date.parse(value.funeral_at) >= Date.parse(value.passed_at), { message: "발인은 임종 일시 이후여야 합니다.", path: ["funeral_at"] });
export type ObituaryInput = z.infer<typeof obituarySchema>;
export type Obituary = ObituaryInput & { id: string; created_at: string };
export type ConversionRow = Omit<ConversionInput, "meta"> & { id: number; meta: Record<string, unknown> | null; created_at: string };
export interface ConversionSummary {
  ok: true;
  days: number;
  totals: { phone_clicks: number; estimate_completes: number; consult_requests: number; total_events: number };
  terms: { utm_term: string; phone_clicks: number; estimate_completes: number; consult_requests: number; total_events: number }[];
  recent: ConversionRow[];
  period: { from: string; to: string; timezone: "Asia/Seoul" };
}
export interface CreatedObituary { ok: true; id: string; shareUrl: string }
