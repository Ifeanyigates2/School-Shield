import { NextResponse } from "next/server";
import { loadState, mutate } from "@/lib/server/school";
import { fail } from "@/lib/server/http";
import { readAuthCookies } from "@/lib/session";
import { mongoUri } from "@/lib/mongo";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    if (!mongoUri()) return fail("MONGODB_URI is not set", 503);
    const { action, payload } = await req.json();
    const auth = await readAuthCookies();
    const result = await mutate(String(action), payload ?? {}, auth.userId);
    const state = await loadState(auth);
    return NextResponse.json({ ...result, state }, { status: result.ok ? 200 : 400 });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Request failed", 503);
  }
}
