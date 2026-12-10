// SafeCode sandbox-only connector. Live credentials are intentionally rejected.
const BASE_URL = "https://api.safecode.vip/v1";

export class SafeCodeError extends Error {
  constructor(message: string, public readonly status = 502) {
    super(message);
    this.name = "SafeCodeError";
  }
}

function sandboxKey() {
  const key = process.env.SAFECODE_API_KEY;
  if (!key) throw new SafeCodeError("SafeCode sandbox key is not configured for this deployment.", 503);
  if (!key.startsWith("sfcd_test_")) {
    throw new SafeCodeError("This VerifyHub integration accepts sandbox keys only. Live keys are blocked.", 403);
  }
  return key;
}

export async function safeCodeRequest<T = unknown>(path: string): Promise<T> {
  if (!path.startsWith("/") || path.includes("..")) {
    throw new SafeCodeError("Invalid SafeCode API path.", 400);
  }
  const response = await fetch(`${BASE_URL}${path}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${sandboxKey()}`,
      Accept: "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  const raw = await response.text();
  let data: any;
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    throw new SafeCodeError("SafeCode returned an unreadable response.");
  }
  if (!response.ok || (typeof data?.errno === "number" && data.errno !== 0)) {
    const message = typeof data?.message === "string"
      ? data.message
      : typeof data?.msg === "string" ? data.msg : "SafeCode sandbox request failed.";
    throw new SafeCodeError(message.slice(0, 180), response.status || 502);
  }
  return data as T;
}
