import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, dbPool } from "@/lib/auth";
import SignOutButton from "@/components/sign-out-button";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const roleResult = await dbPool.query(`SELECT role FROM public."user" WHERE id = $1 LIMIT 1`, [session.user.id]);
  const isAdmin = roleResult.rows[0]?.role === "admin";
  return (
    <main className="dashboard-shell">
      <nav className="nav wrap"><Link className="brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link><div className="nav-actions">{isAdmin && <Link className="login" href="/admin">Admin Control Centre</Link>}<SignOutButton /></div></nav>
      <section className="dashboard-content wrap">
        <div className="eyebrow">YOUR WORKSPACE</div>
        <h1>Welcome to VerifyHub.</h1>
        <p className="hero-text">Your VerifyHub account is ready. Supplier-confirmed number availability and ordering will appear here once approved integrations are active.</p>
        <div className="dashboard-grid">
          <article className="dashboard-panel"><span className="mini-label">ACCOUNT</span><h2>Profile</h2><p>{session.user.email}</p><small>Signed in securely</small></article>
          <article className="dashboard-panel"><span className="mini-label">VERIFICATION ORDERS</span><h2>Not available yet</h2><p>Live ordering is disabled while supplier approval and service checks are completed.</p></article>
          <article className="dashboard-panel"><span className="mini-label">WALLET</span><h2>$0.00</h2><p>Payments and deposits are not enabled.</p></article>
        </div>
        <p className="dashboard-note">Please use the service only for lawful, authorised verification. <Link href="/terms">Read our terms.</Link></p>
      </section>
    </main>
  );
}
