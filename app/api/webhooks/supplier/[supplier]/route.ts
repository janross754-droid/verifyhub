import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { dbPool } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeEqualHex(expected: string, received: string) {
  if (!/^[a-f0-9]{64}$/i.test(received)) return false;
  const left = Buffer.from(expected, "hex");
  const right = Buffer.from(received, "hex");
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ supplier: string }> }
) {
  const { supplier } = await context.params;
  if (!/^[a-z0-9-]{2,40}$/.test(supplier)) {
    return NextResponse.json({ error: "Invalid supplier identifier" }, { status: 400 });
  }

  const secretName = `SUPPLIER_WEBHOOK_SECRET_${supplier.toUpperCase().replace(/-/g, "_")}`;
  const secret = process.env[secretName];
  if (!secret) {
    return NextResponse.json({ error: "Supplier webhook is not configured" }, { status: 503 });
  }

  const eventId = request.headers.get("x-provider-event-id")?.trim();
  const eventType = request.headers.get("x-provider-event-type")?.trim() || "unspecified";
  const signatureHeader = request.headers.get("x-provider-signature") || "";
  const signature = signatureHeader.startsWith("sha256=") ? signatureHeader.slice(7) : "";

  if (!eventId || eventId.length > 200 || !/^[a-zA-Z0-9._:-]+$/.test(eventId)) {
    return NextResponse.json({ error: "Missing or invalid event identifier" }, { status: 400 });
  }
  if (!/^[a-zA-Z0-9._:-]{1,120}$/.test(eventType)) {
    return NextResponse.json({ error: "Invalid event type" }, { status: 400 });
  }

  const rawBody = await request.text();
  if (rawBody.length > 64_000) {
    return NextResponse.json({ error: "Webhook body too large" }, { status: 413 });
  }

  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  if (!safeEqualHex(expected, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  const payloadHash = createHash("sha256").update(rawBody, "utf8").digest("hex");
  try {
    const result = await dbPool.query(
      `INSERT INTO public.supplier_webhook_events
        (supplier_name, provider_event_id, event_type, payload_sha256, processing_status)
       VALUES ($1, $2, $3, $4, 'received')
       ON CONFLICT (supplier_name, provider_event_id) DO NOTHING
       RETURNING id`,
      [supplier, eventId, eventType, payloadHash]
    );

    if (result.rowCount === 0) {
      return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
    }

    return NextResponse.json({ received: true, duplicate: false }, { status: 202 });
  } catch {
    return NextResponse.json({ error: "Webhook could not be recorded" }, { status: 503 });
  }
}
