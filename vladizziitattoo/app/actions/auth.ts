"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE,
  expectedSessionToken,
  safeEqual,
} from "@/lib/auth";

// Best-effort brute-force protection: every wrong password costs a pause, and
// an address is locked out for a while after too many failures. Kept in memory,
// so it resets when the server restarts; the pause still slows every guess.
const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;
const FAIL_DELAY_MS = 1500;
const failures = new Map<string, { count: number; first: number }>();

// Identify the caller by an address the visitor can't fake. On Vercel,
// x-real-ip is set by Vercel's edge from the actual connection. As a fallback,
// use the LAST X-Forwarded-For entry (added by the proxy closest to us); the
// first entries can be supplied by the caller and would let them dodge the lockout.
async function clientKey() {
  const h = await headers();
  const realIp = h.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = h.get("x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean);
  return forwarded?.at(-1) || "unknown";
}

function isLocked(key: string) {
  const entry = failures.get(key);
  if (!entry) return false;
  if (Date.now() - entry.first > LOCK_MS) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(key: string) {
  const entry = failures.get(key);
  if (!entry || Date.now() - entry.first > LOCK_MS) failures.set(key, { count: 1, first: Date.now() });
  else entry.count++;
}

export async function login(formData: FormData) {
  const key = await clientKey();
  if (isLocked(key)) redirect("/admin/login?error=locked");

  const password = formData.get("password");
  const correctPassword = process.env.ADMIN_PASSWORD;
  const token = await expectedSessionToken();

  if (
    typeof password !== "string" ||
    !correctPassword ||
    !token ||
    !safeEqual(password, correctPassword)
  ) {
    recordFailure(key);
    await new Promise((resolve) => setTimeout(resolve, FAIL_DELAY_MS));
    redirect(isLocked(key) ? "/admin/login?error=locked" : "/admin/login?error=1");
  }

  failures.delete(key);
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}
