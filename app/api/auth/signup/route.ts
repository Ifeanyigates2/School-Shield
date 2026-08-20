import { authResponse, fail } from "@/lib/server/http";
import { startSignup } from "@/lib/server/school";
import { friendlyMongoError } from "@/lib/mongo";
import { isRole } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!isRole(String(body.role ?? ""))) {
      return fail("Select your role. Parent / Guardian is required if you collect a child.", 400);
    }
    const result = await startSignup({
      role: body.role,
      name: String(body.name ?? ""),
      email: String(body.email ?? ""),
      phone: String(body.phone ?? ""),
      password: String(body.password ?? ""),
    });
    return authResponse(result);
  } catch (e) {
    return fail(friendlyMongoError(e), 503);
  }
}
