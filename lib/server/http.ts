import { NextResponse } from "next/server";
import { setPendingCookie, setSessionCookie } from "@/lib/session";
import { publicPending, type AuthResult, loadState } from "@/lib/server/school";
import { readAuthCookies } from "@/lib/session";

export async function authResponse(result: AuthResult, extra?: Record<string, unknown>) {
  const sessionUserId = result.sessionUserId === undefined ? (await readAuthCookies()).userId : result.sessionUserId;
  const pendingId = result.pendingId === undefined ? (await readAuthCookies()).pendingId : result.pendingId;
  let state = null;
  try {
    state = await loadState({
      userId: sessionUserId,
      pendingId,
    });
  } catch {
    state = null;
  }
  const safe = { ...result, pendingAuth: publicPending(result.pendingAuth ?? null) };
  const res = NextResponse.json(
    { ...safe, ...extra, state },
    { status: result.ok ? 200 : 400 },
  );
  if (result.sessionUserId !== undefined) setSessionCookie(res, result.sessionUserId);
  if (result.pendingId !== undefined) setPendingCookie(res, result.pendingId);
  return res;
}

export function fail(error: string, status = 500) {
  return NextResponse.json({ ok: false, error }, { status });
}
