import { clearSessionCookie, getSessionFromEvent } from "../../utils/session";
import {
  getClientIp,
  isTrustedOrigin,
  jsonError,
  jsonOk,
  readJsonBody,
} from "../../utils/http";
import { checkRateLimit } from "../../utils/rate-limit";
import { changeUserPassword } from "../../services/user";

export default defineEventHandler(async (event) => {
  try {
    if (!isTrustedOrigin(event)) {
      return jsonError(event, "คำขอไม่ได้มาจากแหล่งที่อนุญาต", 403);
    }

    const ip = getClientIp(event);
    const ipLimit = checkRateLimit(`me:password:ip:${ip}`, 10, 60_000);
    if (!ipLimit.allowed) {
      return jsonError(
        event,
        "ส่งคำขอถี่เกินไป กรุณารอสักครู่",
        429,
        ipLimit.retryAfterSeconds
      );
    }

    const session = await getSessionFromEvent(event);
    if (!session) {
      return jsonError(event, "กรุณาเข้าสู่ระบบ", 401);
    }

    const body = await readJsonBody(event);
    if (!body.ok) {
      return jsonError(event, body.message, body.status);
    }

    const result = await changeUserPassword(session.sub, body.data);
    if (!result.ok) {
      if (result.status === 401 || result.status === 403) {
        clearSessionCookie(event);
      }
      return jsonError(event, result.message, result.status);
    }

    return jsonOk(event, { updated: true }, 200);
  } catch (error: unknown) {
    console.error("[api/me/password][PATCH] unexpected_error", error);
    return jsonError(
      event,
      "เกิดข้อผิดพลาดภายในระบบ กรุณาลองใหม่อีกครั้ง",
      500
    );
  }
});
