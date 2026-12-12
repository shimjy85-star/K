import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/", "/obituary/"] },
    ...(process.env.SITE_URL && { sitemap: new URL("/sitemap.xml", process.env.SITE_URL).href }),
  };
}
