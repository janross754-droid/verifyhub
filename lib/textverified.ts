import { createHmac, timingSafeEqual } from "node:crypto";

const BASE_URL = (process.env.TEXTVERIFIED_BASE_URL || "https://www.textverified.com").replace(/\/$/, "");
const TOKEN_SKEW_MS = 60_000;

type TokenCache = { token: string; expiresAt: number };
let tokenCache: TokenCache | null = null;

function credentials() {
  const apiKey = process.env.TEXTVERIFIED_API_KEY;
  const apiUsername = process.env.TEXTVERIFIED_API_USERNAME;
  if (!apiKey || !apiUsername) {
    throw new Error("TextVerified API credentials are not configured.");
  }
  return { apiKey, apiUsername };
}

async function readJson(response: Response) {
  const text = await response.text();
  let data: any = {};
  try { data = text ? JSON.parse(text) : {}; } catch { data = {}; }
  if (!response.ok) {
    const message = typeof data?.errorDescription === "string"
      ? data.errorDescription
      : typeof data?.message === "string" ? data.message : "TextVerified request failed.";
    throw new Error(`TextVerified API returned ${response.status}: ${message.slice(0, 240)}`);
  }
  return { data, headers: response.headers };
}

async function bearerToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && tokenCache && tokenCache.expiresAt - TOKEN_SKEW_MS > Date.now()) {
    return tokenCache.token;
  }
  const { apiKey, apiUsername } = credentials();
  const response = await fetch(`${BASE_URL}/api/pub/v2/auth`, {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "X-API-USERNAME": apiUsername,
      "Accept": "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  const { data } = await readJson(response);
  if (typeof data?.token !== "string" || typeof data?.expiresAt !== "string") {
    throw new Error("TextVerified returned an invalid authentication response.");
  }
  const expiresAt = Date.parse(data.expiresAt);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    throw new Error("TextVerified returned an expired or invalid bearer token.");
  }
  tokenCache = { token: data.token, expiresAt };
  return tokenCache.token;
}

export async function textVerifiedRequest(path: string, init: RequestInit = {}) {
  if (!path.startsWith("/api/pub/v2/")) throw new Error("Unsupported TextVerified API path.");
  let token = await bearerToken();
  const send = (value: string) => fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Accept": "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers || {}),
      "Authorization": `Bearer ${value}`,
    },
    cache: "no-store",
    signal: init.signal || AbortSignal.timeout(15_000),
  });
  let response = await send(token);
  if (response.status === 401) {
    tokenCache = null;
    token = await bearerToken(true);
    response = await send(token);
  }
  return readJson(response);
}

export async function getTextVerifiedAccount() {
  return (await textVerifiedRequest("/api/pub/v2/account/me")).data;
}

export async function getTextVerifiedServices() {
  return (await textVerifiedRequest("/api/pub/v2/services?numberType=mobile&reservationType=verification")).data;
}

export function verifyTextVerifiedWebhook(rawBody: Buffer, signatureHeader: string, secret: string) {
  const signature = signatureHeader.startsWith("sha256=") ? signatureHeader.slice(7) : "";
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const received = Buffer.from(signature, "hex");
  return expected.length === received.length && timingSafeEqual(expected, received);
}
