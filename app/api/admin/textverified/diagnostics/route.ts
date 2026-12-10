import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth, dbPool } from "@/lib/auth";
import { getTextVerifiedAccount, getTextVerifiedServices } from "@/lib/textverified";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const admin = await dbPool.query(
    'SELECT role FROM public."user" WHERE id = $1 LIMIT 1',
    [session.user.id]
  );
  if (admin.rows[0]?.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  }

  if (!process.env.TEXTVERIFIED_API_KEY || !process.env.TEXTVERIFIED_API_USERNAME) {
    return NextResponse.json({
      connected: false,
      configured: false,
      message: "Add TEXTVERIFIED_API_KEY and TEXTVERIFIED_API_USERNAME to Vercel Production environment variables.",
    }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const [account, services] = await Promise.all([
      getTextVerifiedAccount(),
      getTextVerifiedServices(),
    ]);
    return NextResponse.json({
      connected: true,
      configured: true,
      account: {
        username: account?.username ?? null,
        currentBalance: account?.current_balance ?? account?.currentBalance ?? null,
      },
      services: {
        count: Array.isArray(services) ? services.length : null,
        sample: Array.isArray(services) ? services.slice(0, 5).map((item: any) => ({
          serviceName: item?.serviceName ?? item?.service_name ?? null,
          capability: item?.capability ?? null,
        })) : [],
      },
      livePurchasesEnabled: false,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({
      connected: false,
      configured: true,
      message: "TextVerified connection check failed. Review API credentials and provider status.",
    }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
