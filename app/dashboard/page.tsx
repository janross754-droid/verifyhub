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
    <main className="workspace-shell">
      <nav className="nav wrap workspace-nav">
        <Link className="brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link>
        <div className="nav-actions">{isAdmin && <Link className="admin-shortcut" href="/admin">Admin control centre ↗</Link>}<SignOutButton /></div>
      </nav>
      <section className="workspace wrap">
        <div className="workspace-welcome">
          <div><div className="eyebrow"><span className="pulse" /> YOUR PRIVATE WORKSPACE</div><h1>Good to have you<br />here.</h1><p>Manage your VerifyHub account and keep track of your verification activity in one place.</p></div>
          <div className="welcome-art"><div className="welcome-orbit">V</div><span>YOUR ACCOUNT<br />YOUR ACTIVITY</span></div>
        </div>
        <div className="workspace-grid">
          <article className="workspace-card profile-card"><div className="card-top"><span className="mini-label">ACCOUNT PROFILE</span><span className="card-icon">◉</span></div><h2>{session.user.name || "Your account"}</h2><p>{session.user.email}</p><div className="profile-status"><i /> Signed in securely</div></article>
          <article className="workspace-card status-card"><div className="card-top"><span className="mini-label">VERIFICATION ORDERS</span><span className="card-icon">⌁</span></div><div className="status-number">—</div><h2>Ordering is not live yet</h2><p>We’re completing supplier approval and service checks before accepting orders.</p><span className="status-pill">Coming soon</span></article>
          <article className="workspace-card wallet-card"><div className="card-top"><span className="mini-label">WALLET</span><span className="card-icon">◇</span></div><div className="status-number">$0.00</div><h2>Payments unavailable</h2><p>No deposits or charges can be made while payment setup is pending.</p><span className="status-pill muted-pill">Not activated</span></article>
        </div>
        <section className="workspace-next"><div><div className="eyebrow">WHAT HAPPENS NEXT</div><h2>Your dashboard is ready.<br />Live services are being prepared.</h2><p>We’ll activate ordering only after supplier permissions, reliable message delivery and secure payment processing have been verified.</p></div><div className="next-checks"><div><span>01</span><b>Supplier approval</b><small>Confirm authorised services and coverage</small></div><div><span>02</span><b>Payment setup</b><small>Enable secure checkout after approval</small></div><div><span>03</span><b>Live order testing</b><small>Verify delivery and support workflows</small></div></div></section>
        <div className="workspace-footer"><p>Use VerifyHub only for lawful, authorised verification. <Link href="/terms">Read our terms</Link>.</p><Link href="/">← Back to homepage</Link></div>
      </section>
    </main>
  );
}