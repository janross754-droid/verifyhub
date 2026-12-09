import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, dbPool } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const roleResult = await dbPool.query(`SELECT role FROM public."user" WHERE id = $1 LIMIT 1`, [session.user.id]);
  if (roleResult.rows[0]?.role !== "admin") redirect("/dashboard");

  const result = await dbPool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM public.supplier_routes) AS supplier_routes,
      (SELECT COUNT(*)::int FROM public.supplier_routes WHERE enabled = true) AS enabled_routes,
      (SELECT COUNT(*)::int FROM public.verification_orders) AS total_orders,
      (SELECT COUNT(*)::int FROM public.abuse_events) AS risk_events,
      (SELECT COUNT(*)::int FROM public.countries WHERE enabled = true) AS enabled_countries,
      (SELECT COUNT(*)::int FROM public.verification_services WHERE enabled = true) AS enabled_services,
      (SELECT COUNT(*)::int FROM public.supplier_webhook_events) AS webhook_events,
      (SELECT COUNT(*)::int FROM public.supplier_webhook_events WHERE processing_status = 'failed') AS failed_webhooks
  `);
  const metrics = result.rows[0];
  const customerResult = await dbPool.query(`
    SELECT id, name, email, role, "createdAt"
    FROM public."user"
    ORDER BY "createdAt" DESC
    LIMIT 50
  `);
  const customers = customerResult.rows;

  const cards = [
    { label: "Supplier routes", value: metrics.supplier_routes, note: "Configured in the database" },
    { label: "Live routes", value: metrics.enabled_routes, note: "Only enable after supplier approval" },
    { label: "Verification orders", value: metrics.total_orders, note: "Recorded order count" },
    { label: "Risk events", value: metrics.risk_events, note: "Events awaiting review" },
    { label: "Enabled countries", value: metrics.enabled_countries, note: "Country availability controls" },
    { label: "Enabled services", value: metrics.enabled_services, note: "Permitted service catalogue" },
    { label: "Webhook events", value: metrics.webhook_events, note: "Supplier callbacks recorded" },
    { label: "Failed webhooks", value: metrics.failed_webhooks, note: "Events requiring investigation" }
  ];

  return (
    <main className="dashboard-shell">
      <nav className="nav wrap">
        <Link className="brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link>
        <Link className="login" href="/dashboard">Customer dashboard</Link>
      </nav>
      <section className="dashboard-content wrap">
        <div className="eyebrow">ADMINISTRATION</div>
        <h1>VerifyHub control centre</h1>
        <p className="hero-text">Operational overview. Live ordering and payments remain disabled until supplier approval, service permissions and payment checks are complete.</p>
        <div className="dashboard-grid">
          {cards.map((card) => (
            <article className="dashboard-panel" key={card.label}>
              <span className="mini-label">{card.label.toUpperCase()}</span>
              <h2>{card.value}</h2>
              <p>{card.note}</p>
            </article>
          ))}
        </div>
        <div className="dashboard-panel">
          <span className="mini-label">CUSTOMER ACCOUNTS</span>
          <h2>Registered accounts ({customers.length})</h2>
          {customers.length === 0 ? <p>No customer accounts have been created yet.</p> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                <tbody>
                  {customers.map((customer: { id: string; name: string | null; email: string; role: string; createdAt: Date | string }) => (
                    <tr key={customer.id}>
                      <td>{customer.email}</td>
                      <td>{customer.role}</td>
                      <td>{new Date(customer.createdAt).toLocaleDateString("en-GB")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="dashboard-panel">
          <span className="mini-label">INTEGRATION STATUS</span>
          <h2>Supplier connection not configured</h2>
          <p>No supplier credentials or live number inventory are connected. Add only a provider that explicitly authorises the intended verification use cases and provides a documented API.</p>
          <h2>Payments disabled</h2>
          <p>Customer deposits, purchases and payouts are not available. No real funds can be collected or withdrawn through this dashboard.</p>
          <h2>Safety controls</h2>
          <p>Use only consent-based and authorised verification. Do not offer services intended to bypass platform security, impersonate users, or access accounts without permission.</p>
        </div>
        <p className="dashboard-note"><Link href="/terms">Terms of service</Link> · <Link href="/privacy">Privacy policy</Link></p>
      </section>
    </main>
  );
}
