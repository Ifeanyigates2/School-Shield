import { authResponse, fail } from "@/lib/server/http";
import { completeSignup } from "@/lib/server/school";
import { readAuthCookies } from "@/lib/session";
import { friendlyMongoError } from "@/lib/mongo";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { pendingId } = await readAuthCookies();
    const result = await completeSignup(pendingId, body);
    return authResponse(result);
  } catch (e) {
    return fail(friendlyMongoError(e), 503);
  }
}
