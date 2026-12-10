import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth, dbPool } from "@/lib/auth";
import { safeCodeRequest, SafeCodeError } from "@/lib/safecode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const role = await dbPool.query(
    `SELECT role FROM public."user" WHERE id = $1 LIMIT 1`,
    [session.user.id],
  );
  if (role.rows[0]?.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  if (!process.env.SAFECODE_API_KEY) {
    return NextResponse.json({ configured: false, sandbox: true, message: "Sandbox key is not configured on this deployment." }, { status: 503 });
  }

  try {
    const [balance, countries, services] = await Promise.all([
      safeCodeRequest("/request/balance"),
      safeCodeRequest("/country/retrieve_all"),
      safeCodeRequest("/service/retrieve_all"),
    ]);
    return NextResponse.json(
      { configured: true, sandbox: true, connected: true, balance, countries, services },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const status = error instanceof SafeCodeError ? error.status : 502;
    const message = error instanceof Error ? error.message : "SafeCode sandbox connection failed.";
    return NextResponse.json(
      { configured: true, sandbox: true, connected: false, error: message },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
