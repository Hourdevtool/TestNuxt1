import { getCookie } from "h3";
import {
  clearSessionCookie,
  getSessionFromEvent,
  SESSION_COOKIE_NAME,
} from "../../utils/session";
import { jsonError, jsonOk } from "../../utils/http";
import { getUserProfileById } from "../../services/user";

export default defineEventHandler(async (event) => {
  try {
    const hasCookie = Boolean(getCookie(event, SESSION_COOKIE_NAME));
    const session = await getSessionFromEvent(event);

    if (!session) {
      if (hasCookie) {
        clearSessionCookie(event);
      }
      return jsonError(event, "กรุณาเข้าสู่ระบบ", 401);
    }

    const result = await getUserProfileById(session.sub);
    if (!result.ok) {
      if (result.status === 401 || result.status === 403) {
        clearSessionCookie(event);
      }
      return jsonError(event, result.message, result.status);
    }

    return jsonOk(event, { user: result.data.user }, 200);
  } catch (error: unknown) {
    console.error("[api/me][GET] unexpected_error", error);
    return jsonError(
      event,
      "เกิดข้อผิดพลาดภายในระบบ กรุณาลองใหม่อีกครั้ง",
      500
    );
  }
});
