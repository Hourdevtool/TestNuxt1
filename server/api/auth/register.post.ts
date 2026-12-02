import { setSessionCookie } from "../../utils/session";
import {
  getClientIp,
  isTrustedOrigin,
  jsonError,
  jsonOk,
  readJsonBody,
} from "../../utils/http";
import { checkRateLimit } from "../../utils/rate-limit";
import { registerUser } from "../../services/auth";

export default defineEventHandler(async (event) => {
  try {
    if (!isTrustedOrigin(event)) {
      return jsonError(event, "คำขอไม่ได้มาจากแหล่งที่อนุญาต", 403);
    }

    const ip = getClientIp(event);
    const ipLimit = checkRateLimit(`register:ip:${ip}`, 10, 60_000);
    if (!ipLimit.allowed) {
      return jsonError(event, "ส่งคำขอถี่เกินไป กรุณารอสักครู่", 429);
    }

    const body = await readJsonBody(event);
    if (!body.ok) {
      return jsonError(event, body.message, body.status);
    }

    const result = await registerUser(body.data);
    if (!result.ok) {
      return jsonError(event, result.message, result.status);
    }

    setSessionCookie(event, result.data.token);
    return jsonOk(event, { user: result.data.user }, 201);
  } catch (error: unknown) {
    console.error("[api/auth/register] unexpected_error", error);
    return jsonError(
      event,
      "เกิดข้อผิดพลาดภายในระบบ กรุณาลองใหม่อีกครั้ง",
      500
    );
  }
});
