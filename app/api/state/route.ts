import { loadState } from "@/lib/server/school";
import { fail } from "@/lib/server/http";
import { readAuthCookies } from "@/lib/session";
import { friendlyMongoError, mongoUri } from "@/lib/mongo";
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
    const message = friendlyMongoError(e);
    return fail(message, 503);
  }
}
