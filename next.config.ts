import type { NextConfig } from "next";

process.env.SITE_URL ||= "https://pohang-yewon.pohang-yewon.workers.dev";
if (process.env.SITE_URL === "https://pohang-yewon.pohang-yewon.workers.dev") {
  process.env.NAVER_SITE_VERIFICATION ||= "ead3b669b0d90b1ea7c4a9b7ef581a6a172a2cc4";
}

const config: NextConfig = {
  env: { NEXT_PUBLIC_DISABLE_TRACKING: process.env.NEXT_PUBLIC_DISABLE_TRACKING ?? "1" },
  output: "export",
  trailingSlash: true,
};
export default config;
