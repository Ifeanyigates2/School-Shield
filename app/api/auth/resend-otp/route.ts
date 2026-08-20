import { authResponse, fail } from "@/lib/server/http";
import { resendOtp } from "@/lib/server/school";
import { readAuthCookies } from "@/lib/session";
import { friendlyMongoError } from "@/lib/mongo";

export const runtime = "nodejs";

export async function POST() {
  try {
    const { pendingId } = await readAuthCookies();
    const result = await resendOtp(pendingId);
    return authResponse(result);
  } catch (e) {
    return fail(friendlyMongoError(e), 503);
  }
}
