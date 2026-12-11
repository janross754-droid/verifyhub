import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, dbPool } from "@/lib/auth";
import { setCountryStatus, setServiceStatus } from "./actions";
import SafeCodeSandboxPanel from "@/components/safecode-sandbox-panel";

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
  const [customerResult, customerCountResult] = await Promise.all([
    dbPool.query(`
      SELECT id, name, email, role, "emailVerified", "createdAt"
      FROM public."user"
      ORDER BY "createdAt" DESC
      LIMIT 50
    `),
    dbPool.query(`SELECT COUNT(*)::int AS total FROM public."user"`)
  ]);
  const customers = customerResult.rows;
  const totalCustomers = Number(customerCountResult.rows[0]?.total ?? 0);
  const [routeResult, orderResult, webhookResult, riskResult, countryResult, serviceResult] = await Promise.all([
    dbPool.query(`
      SELECT r.id, r.supplier_name, c.name AS country, s.name AS service,
             r.supplier_cost, r.customer_price, r.currency, r.enabled
      FROM public.supplier_routes r
      LEFT JOIN public.countries c ON c.id = r.country_id
      LEFT JOIN public.verification_services s ON s.id = r.service_id
      ORDER BY r.created_at DESC
      LIMIT 20
    `),
    dbPool.query(`
      SELECT id, status, price, currency, created_at
      FROM public.verification_orders
      ORDER BY created_at DESC
      LIMIT 20
    `),
    dbPool.query(`
      SELECT supplier_name, event_type, processing_status, received_at
      FROM public.supplier_webhook_events
      ORDER BY received_at DESC
      LIMIT 20
    `),
    dbPool.query(`
      SELECT event_type, risk_level, created_at
      FROM public.abuse_events
      ORDER BY created_at DESC
      LIMIT 20
    `),
    dbPool.query(`SELECT id, name, iso2, enabled FROM public.countries WHERE iso2 IN ('GH', 'NG') ORDER BY CASE iso2 WHEN 'GH' THEN 1 WHEN 'NG' THEN 2 END`),
    dbPool.query(`SELECT id, name, enabled FROM public.verification_services ORDER BY name`)
  ]);
  const routes = routeResult.rows;
  const orders = orderResult.rows;
  const webhooks = webhookResult.rows;
  const risks = riskResult.rows;
  const countries = countryResult.rows;
  const services = serviceResult.rows;

  const cards = [
    { label: "Supplier routes", value: metrics.supplier_routes, note: "Configured in the database" },
    { label: "Live routes", value: metrics.enabled_routes, note: "Only enable after supplier approval" },
    { label: "Verification orders", value: metrics.total_orders, note: "Recorded order count" },
    { label: "Risk events", value: metrics.risk_events, note: "Recorded safety events" },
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
          <h2>Registered accounts ({totalCustomers})</h2>
          {customers.length === 0 ? <p>No customer accounts have been created yet.</p> : (
            <>
            <p>Showing the latest {customers.length} accounts. Total registered: {totalCustomers}.</p>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Account</th><th>Email</th><th>Role</th><th>Email status</th><th>Joined</th></tr></thead>
                <tbody>
                  {customers.map((customer: { id: string; name: string | null; email: string; role: string; emailVerified: boolean; createdAt: Date | string }) => (
                    <tr key={customer.id}>
                      <td>{customer.name || "Unnamed account"}</td>
                      <td>{customer.email}</td>
                      <td>{customer.role}</td>
                      <td>{customer.emailVerified ? "Verified" : "Not verified"}</td>
                      <td>{new Date(customer.createdAt).toLocaleDateString("en-GB")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </div>
        <div className="dashboard-panel">
          <span className="mini-label">SUPPLIER ROUTES</span>
          <h2>Configured routes ({routes.length})</h2>
          {routes.length === 0 ? <p>No supplier routes configured. Live inventory remains off.</p> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Supplier</th><th>Country</th><th>Service</th><th>Cost</th><th>Customer price</th><th>Status</th></tr></thead>
              <tbody>{routes.map((route: { id: string; supplier_name: string; country: string | null; service: string | null; supplier_cost: string | number; customer_price: string | number; currency: string; enabled: boolean }) => (
                <tr key={route.id}><td>{route.supplier_name}</td><td>{route.country || "—"}</td><td>{route.service || "—"}</td><td>{route.currency} {route.supplier_cost}</td><td>{route.currency} {route.customer_price}</td><td>{route.enabled ? "Enabled" : "Disabled"}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </div>
        <div className="dashboard-panel">
          <span className="mini-label">RECENT ORDERS</span>
          <h2>Verification activity ({orders.length})</h2>
          {orders.length === 0 ? <p>No verification orders have been placed.</p> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Order</th><th>Status</th><th>Amount</th><th>Created</th></tr></thead>
              <tbody>{orders.map((order: { id: string; status: string; price: string | number; currency: string; created_at: Date | string }) => (
                <tr key={order.id}><td>{order.id.slice(0, 8)}</td><td>{order.status}</td><td>{order.currency} {order.price}</td><td>{new Date(order.created_at).toLocaleString("en-GB")}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </div>
        <div className="dashboard-panel">
          <span className="mini-label">SUPPLIER WEBHOOKS</span>
          <h2>Recent callbacks ({webhooks.length})</h2>
          {webhooks.length === 0 ? <p>No supplier webhook callbacks received.</p> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Supplier</th><th>Event</th><th>Processing</th><th>Received</th></tr></thead>
              <tbody>{webhooks.map((event: { supplier_name: string; event_type: string; processing_status: string; received_at: Date | string }, index: number) => (
                <tr key={index}><td>{event.supplier_name}</td><td>{event.event_type}</td><td>{event.processing_status}</td><td>{new Date(event.received_at).toLocaleString("en-GB")}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </div>
        <div className="dashboard-panel">
          <span className="mini-label">SAFETY REVIEW</span>
          <h2>Recent risk events ({risks.length})</h2>
          {risks.length === 0 ? <p>No abuse or risk events recorded.</p> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Event</th><th>Risk</th><th>Time</th></tr></thead>
              <tbody>{risks.map((event: { event_type: string; risk_level: string; created_at: Date | string }, index: number) => (
                <tr key={index}><td>{event.event_type}</td><td>{event.risk_level}</td><td>{new Date(event.created_at).toLocaleString("en-GB")}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </div>
        <div className="dashboard-panel">
          <span className="mini-label">MARKET CONFIGURATION</span>
          <h2>Country availability</h2>
          <p>VerifyHub is designed for customers in Ghana and Nigeria. These are the only customer markets shown here. Market access does not mean supplier inventory or purchasing is live.</p>
          <div className="table-wrap"><table>
            <thead><tr><th>Country</th><th>Code</th><th>Workspace status</th></tr></thead>
            <tbody>{countries.map((country: { id: number; name: string; iso2: string; enabled: boolean }) => (
              <tr key={country.id}><td>{country.name}</td><td>{country.iso2}</td><td>{country.enabled ? "Enabled" : "Disabled"}</td></tr>
            ))}</tbody>
          </table></div>
          <h2>Service catalogue</h2>
          <p>Services remain disabled until their permitted use, market availability, pricing and supplier authorisation have been reviewed.</p>
          {services.length === 0 ? <p>No services are configured.</p> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Service</th><th>Status</th></tr></thead>
              <tbody>{services.map((service: { id: number; name: string; enabled: boolean }) => (
                <tr key={service.id}><td>{service.name}</td><td>{service.enabled ? "Enabled" : "Disabled"}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </div>
        <SafeCodeSandboxPanel />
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
