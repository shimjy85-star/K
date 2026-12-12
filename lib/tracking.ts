import type { ConversionInput, EventType } from "./contracts";

const KEY = "yewon:attribution:v1";
const fields = ["utm_source", "utm_medium", "utm_term"] as const;
type Attribution = Pick<ConversionInput, typeof fields[number]>;
let enteredAt: number | undefined;
let attribution: Attribution = {};

export function captureAttribution() {
  if (typeof window === "undefined") return;
  enteredAt ??= performance.now();
  const query = new URLSearchParams(window.location.search);
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    if (stored && typeof stored === "object") {
      for (const field of fields) {
        const value = (stored as Record<string, unknown>)[field];
        if (typeof value === "string") attribution[field] = value.slice(0, field === "utm_term" ? 300 : 120);
      }
    }
  } catch { /* 저장소 사용이 제한되면 메모리만 사용합니다. */ }
  if (!fields.some(field => query.has(field)) && document.referrer) {
    const ref = new URL(document.referrer);
    if (/^(m\.)?search\.naver\.com$/.test(ref.hostname)) {
      attribution = {utm_source:"naver",utm_medium:"organic",utm_term:ref.searchParams.get("query")?.slice(0,300) ?? null};
      try { sessionStorage.setItem(KEY, JSON.stringify(attribution)); } catch {}
    }
  }
  if (fields.some(field => query.has(field))) {
    attribution = Object.fromEntries(fields.map(field => [field, query.get(field)?.slice(0, field === "utm_term" ? 300 : 120) ?? null]));
    try { sessionStorage.setItem(KEY, JSON.stringify(attribution)); } catch { /* 전화 연결을 방해하지 않습니다. */ }
  }
}

export function deviceType(): "mobile" | "desktop" | "tablet" {
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
  return /Mobi|iPhone|Android/i.test(ua) ? "mobile" : "desktop";
}

// 제한된 대기 후 전화 연결을 계속합니다. 저장 실패를 성공 로그로 처리하지 않습니다.
export async function trackConversion(event_type: EventType, meta?: Record<string, unknown>): Promise<boolean> {
  captureAttribution();
  try {
    const response = await fetch("/api/conversions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      signal: AbortSignal.timeout(800),
      body: JSON.stringify({ event_type, ...attribution, device_type: deviceType(), page_path: window.location.pathname, stay_seconds: Math.min(604800, Math.floor((performance.now() - (enteredAt ?? performance.now())) / 1000)), meta }),
    });
    return response.ok;
  } catch { return false; }
}
