import { loadState } from "@/lib/server/school";
import { fail } from "@/lib/server/http";
import { readAuthCookies } from "@/lib/session";
import { mongoUri } from "@/lib/mongo";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!mongoUri()) {
      return fail("MONGODB_URI is not set. Add your Atlas connection string in .env.local and on Vercel.", 503);
    }
    const auth = await readAuthCookies();
    const state = await loadState(auth);
    return NextResponse.json(state);
  } catch (e) {
    const message = e instanceof Error ? e.message : "MongoDB connection failed";
    return fail(message, 503);
  }
}
