import { handleApi, type Env } from "./api";

// Workers Static Assets와 Pages Advanced Mode에서 공유하는 진입점입니다.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return handleApi(request, env);
    if (url.hostname === "pohang-yewon.pohang-yewon.workers.dev" &&
        (request.method === "GET" || request.method === "HEAD") &&
        !url.pathname.startsWith("/_next/")) {
      url.hostname = "pojmo.pohang-yewon.workers.dev";
      return Response.redirect(url.href, 301);
    }
    if (/^\/obituary\/[^/]+\/?$/.test(url.pathname) && !/^\/obituary\/(create|view)\/?$/.test(url.pathname)) {
      // Next 정적 export에는 런타임 동적 라우트가 없으므로 공유 URL을 뷰어 셸로 내부 재작성합니다.
      // 주소창의 /obituary/:id는 유지하며 클라이언트가 해당 ID로 API를 조회합니다.
      url.pathname = "/obituary/view/";
      url.search = "";
      const response = await env.ASSETS.fetch(new Request(url, request));
      const headers = new Headers(response.headers);
      headers.set("Cache-Control", "no-store");
      headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      headers.set("Referrer-Policy", "no-referrer");
      return new Response(response.body, { status: response.status, headers });
    }
    return env.ASSETS.fetch(request);
  },
};
