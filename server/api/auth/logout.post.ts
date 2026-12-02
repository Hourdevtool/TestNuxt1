import { clearSessionCookie } from "../../utils/session";
import { isTrustedOrigin, jsonError, jsonOk } from "../../utils/http";

export default defineEventHandler((event) => {
  try {
    if (!isTrustedOrigin(event)) {
      return jsonError(event, "คำขอไม่ได้มาจากแหล่งที่อนุญาต", 403);
    }

    clearSessionCookie(event);
    return jsonOk(event, { loggedOut: true }, 200);
  } catch (error: unknown) {
    console.error("[api/auth/logout] unexpected_error", error);
    return jsonError(
      event,
      "เกิดข้อผิดพลาดภายในระบบ กรุณาลองใหม่อีกครั้ง",
      500
    );
  }
});
