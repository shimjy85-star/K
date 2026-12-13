import { halls } from "../lib/halls";
import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.SITE_URL;
  return site ? ["/", "/cost/", "/funeral-guide/", "/funeral-homes/", "/funeral-homes/board/", "/cost/family/", "/cost/no-room/", ...halls.map(h => "/funeral-homes/"+h.slug+"/")].map(path => ({ url: new URL(path, site).href })) : [];
}
