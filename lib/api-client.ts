export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, { ...init, cache: "no-store" });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = data && typeof data === "object" && "error" in data ? data.error : null;
    const message = error && typeof error === "object" && "message" in error && typeof error.message === "string" ? error.message : "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
    throw new ApiError(response.status, message);
  }
  if (!data) throw new ApiError(502, "서버 응답 형식이 올바르지 않습니다.");
  return data as T;
}
export const adminHeaders = (token: string) => ({ Authorization: `Bearer ${token}` });
