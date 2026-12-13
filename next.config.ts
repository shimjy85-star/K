import type { NextConfig } from "next";

process.env.SITE_URL ||= "https://pohang-yewon.pohang-yewon.workers.dev";

const config: NextConfig = {
  env: { NEXT_PUBLIC_DISABLE_TRACKING: process.env.NEXT_PUBLIC_DISABLE_TRACKING ?? "1" },
  output: "export",
  trailingSlash: true,
};
export default config;
