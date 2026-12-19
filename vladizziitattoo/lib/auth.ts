// Admin session helpers.
//
// The session cookie holds a SHA-256 hash derived from ADMIN_PASSWORD, so it
// can't be forged without knowing the password (previously any cookie named
// `admin-auth` was accepted). Changing ADMIN_PASSWORD logs everyone out.
// Uses Web Crypto only, so it works in both the proxy and server actions.

export const ADMIN_COOKIE = "admin-auth";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** The cookie value a logged-in admin carries, or null if no password is configured. */
export async function expectedSessionToken(): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return sha256Hex(`vladizzii-admin-session:${password}`);
}

export async function isValidSessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const expected = await expectedSessionToken();
  return expected !== null && safeEqual(token, expected);
}
