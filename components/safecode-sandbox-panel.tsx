"use client";

import { useState } from "react";

type Result = {
  configured?: boolean;
  sandbox?: boolean;
  connected?: boolean;
  message?: string;
  error?: string;
  balance?: unknown;
  countries?: unknown;
  services?: unknown;
};

export default function SafeCodeSandboxPanel() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  async function testConnection() {
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch("/api/admin/safecode", { cache: "no-store" });
      const data = await response.json();
      setResult(data);
    } catch {
      setResult({ connected: false, error: "Could not reach the VerifyHub server. Try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="dashboard-panel" aria-labelledby="safecode-test-heading">
      <span className="mini-label">SAFECODE SANDBOX</span>
      <h2 id="safecode-test-heading">Supplier connection test</h2>
      <p>This checks the sandbox key, supplier balance, country catalogue and service catalogue. It does not buy a number or charge a customer.</p>
      <button type="button" onClick={testConnection} disabled={loading}>
        {loading ? "Checking sandbox…" : "Test SafeCode connection"}
      </button>
      {result && (
        <div role="status" aria-live="polite" style={{ marginTop: 16 }}>
          <strong>{result.connected ? "Sandbox connected" : result.configured ? "Connection failed" : "Sandbox key not configured"}</strong>
          {result.error && <p>{result.error}</p>}
          {result.message && <p>{result.message}</p>}
          {result.connected && (
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              <div><b>Supplier balance response</b><pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{JSON.stringify(result.balance, null, 2)}</pre></div>
              <div><b>Country catalogue response</b><pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{JSON.stringify(result.countries, null, 2)}</pre></div>
              <div><b>Service catalogue response</b><pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{JSON.stringify(result.services, null, 2)}</pre></div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
