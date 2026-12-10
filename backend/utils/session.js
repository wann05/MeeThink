export const REFRESH_COOKIE_NAME = "meethink_refresh";

const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function opsiCookie() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
    path: "/api/auth",
  };
}

export function pasangRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    ...opsiCookie(),
    maxAge: REFRESH_COOKIE_MAX_AGE_MS,
  });
}

export function hapusRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, opsiCookie());
}
