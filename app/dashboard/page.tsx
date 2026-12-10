import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, dbPool } from "@/lib/auth";
import SignOutButton from "@/components/sign-out-button";
import WalletMarketSwitcher from "@/components/wallet-market-switcher";

export const dynamic = "force-dynamic";

type OrderRow = {
  id: string;
  status: string;
  price: string | number;
  currency: string;
  created_at: Date | string;
};

type WalletBalanceRow = { currency: string; balance: string | number };

type WalletRow = {
  id: string;
  entry_type: string;
  amount: string | number;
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

function prettyStatus(value: string) {
  return value.replace(/[_-]+/g, " ");
}

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const [userResult, orderResult, countResult, countryResult, serviceResult, walletResult, walletBalanceResult] = await Promise.all([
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
    `, [session.user.id]),
    dbPool.query(`SELECT id, name, iso2, flag FROM public.countries WHERE enabled = true ORDER BY name`),
    dbPool.query(`SELECT id, name FROM public.verification_services WHERE enabled = true ORDER BY name`),
    dbPool.query(`
      SELECT id, entry_type, amount, currency, created_at
      FROM public.wallet_ledger
      WHERE customer_ref = $1
      ORDER BY created_at DESC
      LIMIT 10
    `, [session.user.id]),
    dbPool.query(`
      SELECT currency, COALESCE(SUM(
        CASE
          WHEN entry_type IN ('deposit', 'refund') THEN amount
          WHEN entry_type = 'purchase' THEN -amount
          ELSE amount
        END
      ), 0)::numeric(12,2) AS balance
      FROM public.wallet_ledger
      WHERE customer_ref = $1 AND currency IN ('GHS', 'NGN')
      GROUP BY currency
    `, [session.user.id])
  ]);

  const user = userResult.rows[0];
  const isAdmin = user?.role === "admin";
  const orders = orderResult.rows as OrderRow[];
  const totalOrders = Number(countResult.rows[0]?.total ?? 0);
  const countries = countryResult.rows as { id: string; name: string; iso2: string; flag: string | null }[];
  const services = serviceResult.rows as { id: string; name: string }[];
  const walletEntries = walletResult.rows as WalletRow[];
  const walletBalances = walletBalanceResult.rows as WalletBalanceRow[];
  const balanceFor = (currency: string) => Number(walletBalances.find((row) => row.currency === currency)?.balance ?? 0);
  const firstName = (session.user.name || "there").trim().split(/\s+/)[0] || "there";
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <main className="customer-shell">
      <nav className="customer-nav wrap" aria-label="Customer navigation">
        <Link className="brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link>
        <div className="customer-nav-links">
          <a href="#overview">Overview</a><a href="#services">Services</a><a href="#orders">My orders</a>
        </div>
        <div className="customer-nav-actions">
          {isAdmin && <Link className="admin-shortcut" href="/admin">Admin centre ↗</Link>}
          <div className="nav-user"><span className="nav-user-avatar">{initial}</span><span>{session.user.name || "My account"}</span></div>
          <SignOutButton />
        </div>
      </nav>

      <section className="customer-dashboard wrap" id="overview">
        <div className="customer-welcome">
          <div>
            <div className="eyebrow"><span className="pulse" /> YOUR PRIVATE WORKSPACE</div>
            <h1>Good to see you, {firstName}.</h1>
            <p>Everything you need to manage your verification activity, in one place.</p>
          </div>
          <div className="welcome-account">
            <span className="welcome-avatar">{initial}</span>
            <span><b>{session.user.name || "VerifyHub member"}</b><small>{user?.emailVerified ? "Email verified" : "Email not verified"}</small></span>
            <i className={user?.emailVerified ? "verified-dot" : "pending-dot"} />
          </div>
        </div>

        <div className="customer-launch-banner">
          <div className="launch-symbol">✦</div>
          <div className="launch-copy">
            <span className="launch-kicker">VERIFYHUB SERVICE UPDATE</span>
            <h2>Your workspace is ready. Ordering is coming soon.</h2>
            <p>Your account and wallet workspace is available to review. Service features remain disabled until authorised use, provider approval and safety checks are complete. No purchases or charges can be made while ordering is disabled.</p>
          </div>
          <span className="launch-status">PRE-LAUNCH</span>
        </div>

        <section className="customer-panel order-builder" aria-labelledby="start-order-heading">
          <div className="customer-panel-heading">
            <div><div className="eyebrow">AUTHORISED WORKFLOWS</div><h2 id="start-order-heading">Explore supported markets</h2><p>Ghana and Nigeria are available as account markets. Any future service must be approved for lawful, authorised use and verified before it appears here.</p></div>
            <span className="preview-tag">SETUP PREVIEW</span>
          </div>
          <div className="order-builder-grid">
            <label className="builder-field"><span>1. Select market</span>
              <select defaultValue="" disabled={countries.length === 0}>
                <option value="">{countries.length ? "Choose a country" : "No countries enabled yet"}</option>
                {countries.map((country) => <option value={country.iso2} key={country.id}>{country.flag ? `${country.flag} ` : ""}{country.name}</option>)}
              </select>
            </label>
            <label className="builder-field"><span>2. Service availability</span>
              <select defaultValue="" disabled={services.length === 0}>
                <option value="">{services.length ? "Choose a service" : "No approved services yet"}</option>
                {services.map((service) => <option value={service.id} key={service.id}>{service.name}</option>)}
              </select>
            </label>
            <div className="builder-price"><span>PRICE</span><strong>Shown before purchase</strong><small>No approved services</small></div>
          </div>
          <div className="builder-action-row"><span><i /> Live ordering is currently locked</span><button type="button" disabled>Continue to purchase</button></div>
        </section>

        <section className="customer-panel wallet-panel" id="wallet" aria-labelledby="wallet-heading">
          <div className="wallet-panel-top">
            <div>
              <div className="eyebrow">YOUR VERIFYHUB WALLET</div>
              <h2 id="wallet-heading">Wallet balance</h2>
              <p>Your personal account balance, separate from supplier funds.</p>
            </div>
            <span className="wallet-balance-icon">WALLET</span>
          </div>
          <div className="wallet-balance-row">
            <WalletMarketSwitcher ghanaBalance={balanceFor("GHS")} nigeriaBalance={balanceFor("NGN")} />
            <button className="wallet-fund-button" type="button" disabled title="Online deposits are not enabled yet">Add funds <span>↗</span></button>
          </div>
          <div className="wallet-history-heading"><b>Recent wallet activity</b><span>{walletEntries.length} recent entries</span></div>
          {walletEntries.length === 0 ? (
            <div className="wallet-empty"><span>◇</span><div><b>No wallet transactions yet</b><p>Your verified deposits, purchases and refunds will appear here.</p></div></div>
          ) : (
            <div className="wallet-activity-list">
              {walletEntries.map((entry) => {
                const positive = entry.entry_type === "deposit" || entry.entry_type === "refund" || (entry.entry_type === "adjustment" && Number(entry.amount) >= 0);
                const value = Math.abs(Number(entry.amount));
                return <div className="wallet-activity-row" key={entry.id}>
                  <span className={positive ? "wallet-entry-icon positive" : "wallet-entry-icon"}>{positive ? "+" : "−"}</span>
                  <span className="wallet-entry-copy"><b>{entry.entry_type.replace(/[_-]+/g, " ")}</b><small>{new Date(entry.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</small></span>
                  <strong className={positive ? "wallet-positive" : "wallet-negative"}>{positive ? "+" : "−"}{money(value, entry.currency)}</strong>
                </div>;
              })}
            </div>
          )}
          <div className="wallet-notice"><span>i</span> Online top-ups are temporarily unavailable. Your balance only changes after a verified wallet transaction.</div>
        </section>

        <div className="customer-stat-grid">
          <article className="customer-stat-card">
            <div className="stat-card-top"><span>YOUR ORDERS</span><span className="stat-icon">▤</span></div>
            <strong>{totalOrders}</strong><small>All-time orders on your account</small>
          </article>
          <article className="customer-stat-card">
            <div className="stat-card-top"><span>SERVICE STATUS</span><span className="stat-icon">⌁</span></div>
            <strong className="stat-word">Coming soon</strong><small>Live ordering is not enabled</small>
          </article>
          <article className="customer-stat-card">
            <div className="stat-card-top"><span>WALLET</span><span className="stat-icon">◇</span></div>
            <strong>2 markets</strong><small>Choose Ghana or Nigeria in your wallet panel</small>
          </article>
        </div>

        <section className="customer-section" id="services">
          <div className="customer-section-heading">
            <div><div className="eyebrow">EXPLORE VERIFYHUB</div><h2>Services, made simple.</h2><p>Browse the workspace preview. Live availability will be shown after supplier confirmation.</p></div>
            <span className="preview-tag">SERVICE PREVIEW</span>
          </div>
          <div className="service-preview-grid">
            <article className="service-preview-card service-featured">
              <span className="service-icon">✉</span><span className="service-label">AUTHORISED VERIFICATION</span>
              <h3>Verify users in your own services</h3>
              <p>For approved first-party workflows, manage verification activity for services you own or are authorised to operate.</p>
              <span className="service-disabled">Not available yet <i>•</i> Supplier checks in progress</span>
            </article>
            <article className="service-preview-card">
              <span className="service-icon">◎</span><span className="service-label">GHANA & NIGERIA</span>
              <h3>Clear country availability</h3>
              <p>Market availability does not mean a service is approved or available.</p>
              <span className="service-disabled">Ghana and Nigeria markets</span>
            </article>
            <article className="service-preview-card">
              <span className="service-icon">◷</span><span className="service-label">ORDER TRACKING</span>
              <h3>Know what’s happening</h3>
              <p>Review status updates for approved workflows from your private workspace.</p>
              <a className="service-text-link" href="#orders">View order history ↗</a>
            </article>
          </div>
        </section>

        <section className="customer-panel orders-panel" id="orders" aria-labelledby="orders-heading">
          <div className="customer-panel-heading">
            <div><div className="eyebrow">YOUR ACTIVITY</div><h2 id="orders-heading">Recent orders</h2><p>Your latest verification activity will be listed here.</p></div>
            <span className="panel-count">{orders.length} of {totalOrders} shown</span>
          </div>
          {orders.length === 0 ? (
            <div className="customer-empty-state">
              <div className="empty-order-icon">▤</div><b>No orders yet</b>
              <p>Approved activity and status updates will appear here when those features are enabled.</p>
              <span className="disabled-action">New orders are temporarily unavailable</span>
            </div>
          ) : (
            <div className="customer-orders-list">
              {orders.map((order) => (
                <div className="customer-order-row" key={order.id}>
                  <div className="order-id-block"><span className="order-mini-icon">#</span><span><b>Order {order.id.slice(0, 8).toUpperCase()}</b><small>{new Date(order.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</small></span></div>
                  <span className={`order-status status-${order.status.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>{prettyStatus(order.status)}</span>
                  <b className="order-amount">{money(order.price, order.currency)}</b>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="customer-lower-grid" id="account">
          <section className="customer-panel account-panel">
            <div className="eyebrow">ACCOUNT SETTINGS</div><h2>Your account</h2>
            <div className="account-detail"><span>Full name</span><b>{session.user.name || "Not provided"}</b></div>
            <div className="account-detail"><span>Email address</span><b>{session.user.email}</b></div>
            <div className="account-detail"><span>Email status</span><b className={user?.emailVerified ? "account-active" : "account-pending"}>{user?.emailVerified ? "Verified" : "Not verified"}</b></div>
            <div className="account-detail"><span>Member since</span><b>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" }) : "—"}</b></div>
          </section>
          <section className="customer-panel safety-panel">
            <div className="safety-panel-icon">✳</div><div className="eyebrow">PRIVACY & SAFETY</div>
            <h2>Your security matters.</h2>
            <p>Keep your password private. Use VerifyHub only for verification in services you own or are authorised to operate. Do not use it to bypass another platform’s account-security or identity checks.</p>
            <div className="safety-links"><Link href="/privacy">Privacy policy ↗</Link><Link href="/terms">Terms of service ↗</Link></div>
          </section>
        </div>

        <footer className="customer-footer"><span>© {new Date().getFullYear()} VerifyHub · Your private workspace</span><Link href="/">Back to homepage ↗</Link></footer>
      </section>
    </main>
  );
}
