import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.SITE_URL;
  return site ? ["/", "/funeral-guide/", "/funeral-homes/", "/cost/family/", "/cost/no-room/"].map(path => ({ url: new URL(path, site).href })) : [];
}
