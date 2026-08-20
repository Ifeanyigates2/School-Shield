import { authResponse, fail } from "@/lib/server/http";
import { startSignup } from "@/lib/server/school";
import type { Role } from "@/lib/types";
import { friendlyMongoError } from "@/lib/mongo";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await startSignup({
      role: body.role as Role,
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
