import { authResponse, fail } from "@/lib/server/http";
import { verifyOtp } from "@/lib/server/school";
import { readAuthCookies } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { code } = await req.json();
    const { pendingId } = await readAuthCookies();
    const result = await verifyOtp(pendingId, String(code ?? ""));
    return authResponse(result);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "OTP verification failed", 503);
  }
}
