import { authResponse, fail } from "@/lib/server/http";
import { login } from "@/lib/server/school";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const result = await login(String(email ?? ""), String(password ?? ""));
    return authResponse(result);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Login failed", 503);
  }
}
