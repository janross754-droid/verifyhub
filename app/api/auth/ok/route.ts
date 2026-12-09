import { auth } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    await auth.api.getSession({ headers: new Headers() });
    return Response.json({ status: "ok", authentication: "configured" });
  } catch {
    return Response.json({ status: "error" }, { status: 503 });
  }
}
