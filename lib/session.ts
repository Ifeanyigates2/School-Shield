import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

export const SESSION_COOKIE = "ss_session";
export const PENDING_COOKIE = "ss_pending";

function secret() {
  return process.env.SESSION_SECRET || "schoolshield-dev-secret-change-me";
}

export function signValue(value: string) {
  const sig = createHmac("sha256", secret()).update(value).digest("hex");
  return `${value}.${sig}`;
}

export function verifyValue(raw?: string | null) {
  if (!raw) return null;
  const idx = raw.lastIndexOf(".");
  if (idx <= 0) return null;
  const value = raw.slice(0, idx);
  const sig = raw.slice(idx + 1);
  const expected = createHmac("sha256", secret()).update(value).digest("hex");
  try {
    if (sig.length !== expected.length) return null;
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    return value;
  } catch {
    return null;
  }
}

const baseCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function setSessionCookie(res: NextResponse, userId: string | null) {
  if (!userId) {
    res.cookies.set(SESSION_COOKIE, "", { ...baseCookie, maxAge: 0 });
    return;
  }
  res.cookies.set(SESSION_COOKIE, signValue(userId), { ...baseCookie, maxAge: 60 * 60 * 24 * 14 });
}

export function setPendingCookie(res: NextResponse, pendingId: string | null) {
  if (!pendingId) {
    res.cookies.set(PENDING_COOKIE, "", { ...baseCookie, maxAge: 0 });
    return;
  }
  res.cookies.set(PENDING_COOKIE, signValue(pendingId), { ...baseCookie, maxAge: 60 * 15 });
}

export async function readAuthCookies() {
  const jar = await cookies();
  return {
    userId: verifyValue(jar.get(SESSION_COOKIE)?.value),
    pendingId: verifyValue(jar.get(PENDING_COOKIE)?.value),
  };
}
