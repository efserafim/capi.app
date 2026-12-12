export const PASSWORD_RECOVERY_COOKIE = "capi_pw_recovery";

export const passwordRecoveryCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60,
  secure: process.env.NODE_ENV === "production",
};
