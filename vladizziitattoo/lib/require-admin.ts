import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidSessionToken } from "@/lib/auth";

// Server actions are public HTTP endpoints, so each admin action checks the
// session itself; the proxy only guards the /admin pages.
export async function requireAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await isValidSessionToken(token))) {
    throw new Error("Unauthorized");
  }
}
