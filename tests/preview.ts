// Windows에서 workerd가 실행되지 않을 때 UI 확인용 임시 서버입니다.
// 배포용 서버가 아니며, 실제 D1 대신 메모리 SQLite를 사용합니다. 종료하면 테스트 데이터가 사라집니다.
import { createServer } from "node:http";
import { readFileSync, statSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import worker from "../worker/index";
import type { Env } from "../worker/api";

const db = new DatabaseSync(":memory:");
db.exec(readFileSync("migrations/0001_initial.sql", "utf8"));
db.exec(readFileSync("migrations/0002_blog.sql", "utf8"));
function prepare(sql: string, values: SQLInputValue[] = []) {
  return {
    bind: (...bound: SQLInputValue[]) => prepare(sql, bound),
    all: async () => ({ results: db.prepare(sql).all(...values) }),
    first: async () => db.prepare(sql).get(...values) ?? null,
    run: async () => { const info = db.prepare(sql).run(...values); return { meta: { last_row_id: Number(info.lastInsertRowid) } }; },
  };
}
const root = resolve("out");
const mime: Record<string, string> = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "application/javascript", ".json": "application/json", ".txt": "text/plain", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon" };
const env = {
  ADMIN_TOKEN: "local-preview-only-not-a-production-secret",
  DB: { prepare, batch: (statements: { all: () => Promise<unknown> }[]) => Promise.all(statements.map(statement => statement.all())) },
  ASSETS: { fetch: async (request: Request) => {
    try {
      let file = resolve(root, "." + decodeURIComponent(new URL(request.url).pathname));
      if (file !== root && !file.startsWith(root + sep)) return new Response("Forbidden", { status: 403 });
      if (statSync(file).isDirectory()) file = resolve(file, "index.html");
      return new Response(request.method === "HEAD" ? null : readFileSync(file), { headers: { "Content-Type": mime[extname(file)] ?? "application/octet-stream" } });
    } catch { return new Response("Not found", { status: 404 }); }
  } },
} as unknown as Env;
const server = createServer(async (incoming, outgoing) => {
  try {
    const chunks: Buffer[] = [];
    for await (const chunk of incoming) chunks.push(Buffer.from(chunk));
    const method = incoming.method ?? "GET";
    const request = new Request(`http://127.0.0.1:8788${incoming.url}`, { method, headers: incoming.headers as Record<string, string>, ...(method !== "GET" && method !== "HEAD" ? { body: Buffer.concat(chunks) } : {}) });
    const response = await worker.fetch(request, env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch { outgoing.writeHead(500); outgoing.end("Preview error"); }
});
server.listen(8788, "127.0.0.1", () => console.log("SQLite test preview: http://127.0.0.1:8788 (memory database, local-only test token in tests/preview.ts)"));
function close() { server.close(() => { db.close(); process.exit(0); }); }
process.on("SIGINT", close); process.on("SIGTERM", close);
