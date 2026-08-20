import { authResponse, fail } from "@/lib/server/http";
import { demoLogin } from "@/lib/server/school";
import { friendlyMongoError } from "@/lib/mongo";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const result = await demoLogin(String(email ?? ""));
    return authResponse(result);
  } catch (e) {
    return fail(friendlyMongoError(e), 503);
  }
}
