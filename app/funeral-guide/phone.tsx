"use client";
import { useEffect } from "react";
import { captureAttribution, trackConversion } from "../../lib/tracking";
const number = process.env.NEXT_PUBLIC_PHONE || "010-3334-1317";
export function GuideCall() {
  useEffect(() => { captureAttribution(); }, []);
  return <a href={`tel:${number}`} className="mt-6 flex min-h-14 items-center justify-center bg-[#C5A059] px-2 text-sm font-semibold text-[#0F172A]" onClick={() => { void trackConversion("phone_click", { placement: location.pathname }); }}>상조 상담 {number}</a>;
}
