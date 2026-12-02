import type { H3Event } from "h3";
import { getHeader, readRawBody, setResponseHeader, setResponseStatus } from "h3";

// สั่งเบราว์เซอร์/proxy ห้าม cache ข้อมูล API
function applyNoStoreHeaders(event: H3Event): void {
  setResponseHeader(
    event,
    "Cache-Control",
    "no-store, no-cache, must-revalidate, private"
  );
  setResponseHeader(event, "Pragma", "no-cache");
}

// ส่ง Response สำเร็จ
export function jsonOk<T>(event: H3Event, data: T, status = 200) {
  applyNoStoreHeaders(event);
  setResponseStatus(event, status);
  return { ok: true as const, data };
}

// ส่ง Response ผิดพลาด
export function jsonError(
  event: H3Event,
  message: string,
  status: number,
  retryAfterSeconds?: number
) {
  applyNoStoreHeaders(event);
  if (retryAfterSeconds !== undefined) {
    setResponseHeader(event, "Retry-After", String(retryAfterSeconds));
  }
  setResponseStatus(event, status);
  return { ok: false as const, message };
}

// กัน CSRF ข้ามโดเมน: Origin ต้องตรงกับ Host
export function isTrustedOrigin(event: H3Event): boolean {
  const origin = getHeader(event, "origin");
  if (!origin) return true;
  const host = getHeader(event, "x-forwarded-host") ?? getHeader(event, "host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// ดึง IP จริงของผู้ใช้งาน
export function getClientIp(event: H3Event): string {
  const forwarded = getHeader(event, "x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return getHeader(event, "x-real-ip")?.trim() || "unknown";
}

// อ่าน JSON body
export async function readJsonBody(
  event: H3Event,
  maxBytes = 4_096
): Promise<
  | { ok: true; data: unknown }
  | { ok: false; status: number; message: string }
> {
  const contentType = (getHeader(event, "content-type") ?? "").toLowerCase();
  if (!contentType.includes("application/json")) {
    return { ok: false, status: 415, message: "รองรับเฉพาะ application/json" };
  }

  const text = (await readRawBody(event, "utf8")) ?? "";
  if (text.length > maxBytes) {
    return { ok: false, status: 413, message: "ขนาดข้อมูลเกินกำหนด" };
  }

  try {
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, status: 400, message: "รูปแบบ JSON ไม่ถูกต้อง" };
  }
}
