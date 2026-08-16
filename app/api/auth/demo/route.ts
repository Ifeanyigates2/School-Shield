import { authResponse, fail } from "@/lib/server/http";
import { demoLogin } from "@/lib/server/school";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const result = await demoLogin(String(email ?? ""));
    return authResponse(result);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Demo login failed", 503);
  }
}
