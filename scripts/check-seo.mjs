import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";

const read = path => readFileSync("out/" + path, "utf8");
const urls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert(urls.length, "사이트맵이 비었습니다. SITE_URL을 지정해 다시 빌드하세요.");
const origin = new URL(urls[0]).origin;
assert(origin.startsWith("https://"));
assert(read("robots.txt").includes("Sitemap: " + origin + "/sitemap.xml"));
const paths = readdirSync("out", {recursive:true}).map(p=>p.replaceAll("\\","/"))
  .filter(p=>/(^|\/)index\.html$/.test(p) && !/^(admin|obituary|404|_not-found)\//.test(p))
  .map(p=>"/"+p.slice(0,-10));
assert.deepEqual([...urls].sort(), paths.map(p=>origin+p).sort());
const titles = new Set(), descriptions = new Set(), reachable = new Set(["/"]);
for (const path of reachable) {
  const html = read(path.slice(1)+"index.html");
  assert(html.includes('rel="canonical" href="'+origin+path+'"'),path+" canonical");
  assert(!/<meta name="robots"[^>]*noindex/.test(html),path);
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path+" h1");
  const title = html.match(/<title>([^<]+)</)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert(title && !titles.has(title),path+" title");
  assert(desc && !descriptions.has(desc),path+" description");
  titles.add(title);
  descriptions.add(desc);
  for (const [,link] of html.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/g)) {
    const target = new URL(link,origin).pathname;
    if (paths.includes(target)) reachable.add(target);
  }
}
assert.deepEqual([...reachable].sort(), paths.sort());
console.log("SEO 검사 통과", paths.length, origin);
