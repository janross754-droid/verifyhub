import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, dbPool } from "@/lib/auth";
import SignOutButton from "@/components/sign-out-button";

export const dynamic = "force-dynamic";

type OrderRow = {
  id: string;
  status: string;
  price: string | number;
  currency: string;
  created_at: Date | string;
};

function money(value: string | number, currency: string) {
  const amount = Number(value);
  const code = currency.trim() || "USD";
  if (!Number.isFinite(amount) || !/^[A-Z]{3}$/.test(code)) return "—";
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency: code }).format(amount);
  } catch {
    return "—";
  }
}

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const [roleResult, orderResult, countResult] = await Promise.all([
    dbPool.query(`SELECT role, "emailVerified", "createdAt" FROM public."user" WHERE id = $1 LIMIT 1`, [session.user.id]),
    dbPool.query(`
      SELECT id, status, price, currency, created_at
      FROM public.verification_orders
      WHERE customer_ref = $1
      ORDER BY created_at DESC
      LIMIT 8
    `, [session.user.id]),
    dbPool.query(`
      SELECT COUNT(*)::int AS total
      FROM public.verification_orders
      WHERE customer_ref = $1
    `, [session.user.id])
  ]);

  const user = roleResult.rows[0];
  const isAdmin = user?.role === "admin";
  const orders = orderResult.rows as OrderRow[];
  const totalOrders = Number(countResult.rows[0]?.total ?? 0);
  const firstName = (session.user.name || "there").trim().split(/\s+/)[0] || "there";

  return (
    <main className="customer-shell">
      <nav className="customer-nav wrap" aria-label="Customer navigation">
        <Link className="brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link>
        <div className="customer-nav-actions">
          {isAdmin && <Link className="admin-shortcut" href="/admin">Admin control centre ↗</Link>}
          <span className="nav-account">{session.user.email}</span>
          <SignOutButton />
        </div>
      </nav>

      <section className="customer-dashboard wrap">
        <div className="customer-heading">
          <div>
            <div className="eyebrow"><span className="pulse" /> CUSTOMER WORKSPACE</div>
            <h1>Welcome back, {firstName}.</h1>
            <p>Your account, verification activity and service updates — together in one place.</p>
          </div>
          <div className="customer-account-chip">
            <span className="customer-avatar">{firstName.charAt(0).toUpperCase()}</span>
            <span><b>{session.user.name || "VerifyHub member"}</b><small>{user?.emailVerified ? "Email verified" : "Account email not verified"}</small></span>
            <i className={user?.emailVerified ? "verified-dot" : "pending-dot"} aria-label={user?.emailVerified ? "Verified" : "Not verified"} />
          </div>
        </div>

        <div className="customer-status-banner" role="status">
          <div className="status-banner-icon">i</div>
          <div><b>Customer ordering is not open yet</b><p>We’re completing supplier connection and order-delivery checks. You cannot be charged while purchases are disabled.</p></div>
          <span className="coming-soon-label">PRE-LAUNCH</span>
        </div>

        <div className="customer-stat-grid">
          <article className="customer-stat-card"><div className="stat-card-top"><span>ALL YOUR ORDERS</span><span className="stat-icon">▤</span></div><strong>{totalOrders}</strong><small>Total orders on this account</small></article>
          <article className="customer-stat-card"><div className="stat-card-top"><span>ORDERING STATUS</span><span className="stat-icon">⌁</span></div><strong className="stat-word">Coming soon</strong><small>Live number orders are disabled</small></article>
          <article className="customer-stat-card"><div className="stat-card-top"><span>WALLET & PAYMENTS</span><span className="stat-icon">◇</span></div><strong className="stat-word">Inactive</strong><small>No deposits or customer charges</small></article>
        </div>

        <section className="customer-panel orders-panel" aria-labelledby="orders-heading">
          <div className="customer-panel-heading"><div><div className="eyebrow">ACTIVITY</div><h2 id="orders-heading">Your verification orders</h2><p>Latest 8 orders linked to your account.</p></div><span className="panel-count">{orders.length} of {totalOrders} shown</span></div>
          {orders.length === 0 ? (
            <div className="customer-empty-state"><div className="empty-order-icon">▤</div><b>No orders yet</b><p>When ordering becomes available, your order details and status updates will appear here.</p><span className="disabled-action">New orders temporarily unavailable</span></div>
          ) : (
            <div className="customer-orders-list">
              {orders.map((order) => (
                <div className="customer-order-row" key={order.id}>
                  <div className="order-id-block"><span className="order-mini-icon">#</span><span><b>Order {order.id.slice(0, 8).toUpperCase()}</b><small>{new Date(order.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</small></span></div>
                  <span className={`order-status status-${order.status.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>{order.status.replace(/[_-]+/g, " ")}</span>
                  <b className="order-amount">{money(order.price, order.currency)}</b>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="customer-lower-grid">
          <section className="customer-panel account-panel"><div className="eyebrow">ACCOUNT DETAILS</div><h2>Your profile</h2><div className="account-detail"><span>Full name</span><b>{session.user.name || "Not provided"}</b></div><div className="account-detail"><span>Email address</span><b>{session.user.email}</b></div><div className="account-detail"><span>Account status</span><b className="account-active">● Active session</b></div><div className="account-detail"><span>Member since</span><b>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" }) : "—"}</b></div></section>
          <section className="customer-panel safety-panel"><div className="safety-panel-icon">✳</div><div className="eyebrow">YOUR PRIVACY MATTERS</div><h2>Keep your account secure.</h2><p>Never share your password or verification messages. Use VerifyHub only for lawful verification you are authorised to complete.</p><div className="safety-links"><Link href="/privacy">Privacy policy ↗</Link><Link href="/terms">Terms of service ↗</Link></div></section>
        </div>

        <footer className="customer-footer"><span>© {new Date().getFullYear()} VerifyHub</span><Link href="/">Back to homepage</Link></footer>
      </section>
    </main>
  );
}
