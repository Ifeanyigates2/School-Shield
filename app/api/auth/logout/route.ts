import { NextResponse } from "next/server";
import { setPendingCookie, setSessionCookie } from "@/lib/session";
import { loadState } from "@/lib/server/school";

export const runtime = "nodejs";

export async function POST() {
  const res = NextResponse.json({
    ok: true,
    state: await loadState({ userId: null, pendingId: null }).catch(() => null),
  });
  setSessionCookie(res, null);
  setPendingCookie(res, null);
  return res;
}
