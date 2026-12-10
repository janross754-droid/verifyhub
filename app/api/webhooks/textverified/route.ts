import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { dbPool } from "@/lib/auth";
import { verifyTextVerifiedWebhook } from "@/lib/textverified";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const secret = process.env.TEXTVERIFIED_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "TextVerified webhook is not configured" }, { status: 503 });
  }

  const eventId = request.headers.get("x-webhook-event-id")?.trim();
  const signature = request.headers.get("x-webhook-signature") || "";
  if (!eventId || eventId.length > 200 || !/^[a-zA-Z0-9._:-]+$/.test(eventId)) {
    return NextResponse.json({ error: "Missing or invalid event ID" }, { status: 400 });
  }

  const rawBody = Buffer.from(await request.arrayBuffer());
  if (rawBody.length > 64_000) {
    return NextResponse.json({ error: "Webhook body too large" }, { status: 413 });
  }
  if (!verifyTextVerifiedWebhook(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody.toString("utf8"));
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Invalid payload");
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType = typeof payload.eventType === "string"
    ? payload.eventType
    : typeof payload.type === "string" ? payload.type : "messageReceived";
  const payloadHash = createHash("sha256").update(rawBody).digest("hex");

  try {
    const result = await dbPool.query(
      `INSERT INTO public.supplier_webhook_events
        (supplier_name, provider_event_id, event_type, payload_sha256, processing_status)
       VALUES ('textverified', $1, $2, $3, 'received')
       ON CONFLICT (supplier_name, provider_event_id) DO NOTHING
       RETURNING id`,
      [eventId, eventType.slice(0, 120), payloadHash]
    );
    return NextResponse.json(
      { received: true, duplicate: result.rowCount === 0, recorded: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Webhook could not be recorded" }, { status: 503 });
  }
}
