"use client";
import { trackConversion } from "../../lib/tracking";
const number = process.env.NEXT_PUBLIC_PHONE || "010-8258-5533";
export function GuideCall() {
  return <a href={`tel:${number}`} className="action mt-6" onClick={() => { void trackConversion("phone_click", { placement: "funeral_guide" }); }}>장례 준비 전화 상담 {number}</a>;
}
