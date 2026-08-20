import { authResponse, fail } from "@/lib/server/http";
import { startSocialAuth } from "@/lib/server/school";
import { friendlyMongoError } from "@/lib/mongo";
import { isRole } from "@/lib/utils";
import type { AuthProvider } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const provider = String(body.provider ?? "") as AuthProvider;
    const mode = body.mode === "login" ? "login" : "signup";
    const roleRaw = String(body.role ?? "");
    if (mode === "signup" && !isRole(roleRaw)) {
      return fail("Select your role first, for example Parent / Guardian.", 400);
    }
    const result = await startSocialAuth({
      provider,
      mode,
      role: isRole(roleRaw) ? roleRaw : undefined,
      name: String(body.name ?? ""),
      email: String(body.email ?? ""),
      phone: String(body.phone ?? ""),
    });
    return authResponse(result);
  } catch (e) {
    return fail(friendlyMongoError(e), 503);
  }
}
