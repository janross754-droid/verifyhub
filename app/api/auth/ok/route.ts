import { dbPool } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    await dbPool.query("SELECT 1");
    return Response.json({ status: "ok", database: "connected", authentication: "configured" });
  } catch {
    return Response.json({ status: "error", database: "unavailable" }, { status: 503 });
  }
}
